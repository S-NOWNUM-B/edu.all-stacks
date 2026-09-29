import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowDownUp,
  ArrowUpRight,
  Check,
  CircleAlert,
  LoaderCircle,
  Wallet,
  RefreshCw,
  X,
} from "lucide-react";
import { address, createNoopSigner, type Instruction } from "@solana/kit";
import type { WalletAccount } from "@wallet-standard/base";
import {
  ammInstruction,
  derivePool,
  ensureAccounts,
  explorer,
  loadPool,
  PROGRAM_ID,
  short,
  type PoolAddresses,
  type PoolSnapshot,
} from "./client";
import {
  connect,
  disconnect,
  sendWallet,
  wallets,
  watchAccount,
  watchWallets,
  type CompatibleWallet,
  type TxStatus,
} from "./wallet";
import {
  depositQuote,
  formatAmount,
  minimum,
  parseAmount,
  swapQuote,
  withdrawQuote,
} from "./math";
import { explainError } from "./errors";
import deployment from "./deployment.json";

type Notice = ReturnType<typeof explainError>;
const fmt = formatAmount;
export function App() {
  const [available, setAvailable] = useState(wallets);
  const [wallet, setWallet] = useState<CompatibleWallet>();
  const [account, setAccount] = useState<WalletAccount>();
  const [picker, setPicker] = useState(false);
  const [mints, setMints] = useState<[string, string]>([
    deployment.mintA ?? "",
    deployment.mintB ?? "",
  ]);
  const [pool, setPool] = useState<PoolAddresses>();
  const [snapshot, setSnapshot] = useState<PoolSnapshot>();
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>();
  const [tx, setTx] = useState<TxStatus>();
  const [direction, setDirection] = useState(true);
  const [input, setInput] = useState("");
  const [slippage, setSlippage] = useState("0.5");
  const [mode, setMode] = useState<"add" | "remove">("add");
  const [amountA, setAmountA] = useState("");
  const [amountB, setAmountB] = useState("");
  const [lpAmount, setLpAmount] = useState("");
  const owner = account ? address(account.address) : undefined;
  const decimalsIn = direction ? snapshot?.decimalsA : snapshot?.decimalsB;
  const decimalsOut = direction ? snapshot?.decimalsB : snapshot?.decimalsA;
  const bps = Math.round(Number(slippage.replace(",", ".")) * 100);
  const quote = (() => {
    try {
      if (!snapshot || !input) return undefined;
      return swapQuote(
        parseAmount(input, decimalsIn),
        direction ? snapshot.reserveA : snapshot.reserveB,
        direction ? snapshot.reserveB : snapshot.reserveA,
      );
    } catch {
      return undefined;
    }
  })();
  const liquidity = (() => {
    try {
      if (!snapshot) return undefined;
      return mode === "add"
        ? depositQuote(
            parseAmount(amountA, snapshot.decimalsA),
            parseAmount(amountB, snapshot.decimalsB),
            snapshot.reserveA,
            snapshot.reserveB,
            snapshot.supply,
          )
        : {
            ...withdrawQuote(
              parseAmount(lpAmount),
              snapshot.reserveA,
              snapshot.reserveB,
              snapshot.supply,
            ),
            shares: parseAmount(lpAmount),
          };
    } catch {
      return undefined;
    }
  })();
  const minOut = (() => {
    try {
      return quote ? minimum(quote.output, bps) : undefined;
    } catch {
      return undefined;
    }
  })();

  useEffect(() => watchWallets(() => setAvailable(wallets())), []);
  useEffect(
    () => (wallet ? watchAccount(wallet, setAccount) : undefined),
    [wallet],
  );
  useEffect(() => {
    if (!pool) return;
    let active = true;
    const refresh = async () => {
      try {
        const data = await loadPool(pool, owner);
        if (active) {
          setSnapshot(data);
        }
      } catch (error) {
        if (active) {
          setSnapshot(undefined);
          setNotice(explainError(error));
        }
      }
    };
    void refresh();
    const timer = setInterval(() => void refresh(), 15_000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [pool, owner]);
  useEffect(() => {
    if (!deployment.mintA || !deployment.mintB) return;
    void derivePool(deployment.mintA, deployment.mintB)
      .then(setPool)
      .catch((e) => setNotice(explainError(e)));
  }, []);
  useEffect(() => {
    if (!picker) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPicker(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [picker]);

  async function refresh() {
    if (!pool) return;
    setLoading(true);
    try {
      setSnapshot(await loadPool(pool, owner));
      setNotice(undefined);
    } catch (e) {
      setSnapshot(undefined);
      setNotice(explainError(e));
    } finally {
      setLoading(false);
    }
  }
  async function selectPool(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setNotice(undefined);
    setSnapshot(undefined);
    try {
      const p = await derivePool(...mints);
      const data = await loadPool(p, owner);
      setPool(p);
      setSnapshot(data);
      setMints([p.mintA, p.mintB]);
    } catch (e) {
      setPool(undefined);
      setNotice(explainError(e));
    } finally {
      setLoading(false);
    }
  }
  async function connectWallet(selected: CompatibleWallet) {
    try {
      const a = await connect(selected);
      setWallet(selected);
      setAccount(a);
      setPicker(false);
      setNotice(undefined);
    } catch (e) {
      setNotice(explainError(e));
    }
  }
  async function transact(action: "initialize" | "swap" | "add" | "remove") {
    if (!wallet || !account || !owner) {
      setPicker(true);
      return;
    }
    if (!pool || !snapshot) return;
    setBusy(true);
    setNotice(undefined);
    setTx({ phase: "Подготовка транзакции" });
    let sent: string | undefined;
    try {
      const instructions: Instruction[] = [];
      if (action === "initialize")
        instructions.push(await ammInstruction("initialize_pool", pool, owner));
      instructions.push(
        ...(await ensureAccounts(pool, createNoopSigner(owner))),
      );
      if (action === "swap") {
        const value = parseAmount(input, decimalsIn);
        if (value > (direction ? snapshot.balanceA : snapshot.balanceB))
          throw new Error("Недостаточно токенов на балансе.");
        if (!quote)
          throw new Error("Введите корректное количество для обмена.");
        instructions.push(
          await ammInstruction("swap_exact_in", pool, owner, [
            direction,
            value,
            minimum(quote.output, bps),
          ]),
        );
      } else if (action === "add") {
        if (!liquidity) throw new Error("Введите количество обоих токенов.");
        if (liquidity.a > snapshot.balanceA || liquidity.b > snapshot.balanceB)
          throw new Error("Недостаточно токенов на балансе.");
        instructions.push(
          await ammInstruction("add_liquidity", pool, owner, [
            parseAmount(amountA, snapshot.decimalsA),
            parseAmount(amountB, snapshot.decimalsB),
            minimum(liquidity.shares, bps),
          ]),
        );
      } else if (action === "remove") {
        const shares = parseAmount(lpAmount);
        if (shares > snapshot.balanceLp)
          throw new Error("Недостаточно LP для вывода.");
        if (!liquidity) throw new Error("Введите корректное количество LP.");
        instructions.push(
          await ammInstruction("remove_liquidity", pool, owner, [
            shares,
            minimum(liquidity.a, bps),
            minimum(liquidity.b, bps),
          ]),
        );
      }
      await sendWallet(wallet, account, instructions, (state) => {
        sent = state.signature;
        setTx(state);
      });
      setSnapshot(await loadPool(pool, owner));
    } catch (e) {
      setNotice(explainError(e));
      setTx((current) =>
        current?.phase === "Транзакция подтверждена"
          ? current
          : { phase: "Операция не подтверждена", signature: sent },
      );
    } finally {
      setBusy(false);
    }
  }
  const disabled = busy || loading || !snapshot?.initialized;
  const amountError = (() => {
    try {
      if (input) parseAmount(input, decimalsIn);
      return "";
    } catch (e) {
      return explainError(e).message;
    }
  })();
  const slipError =
    Number.isFinite(bps) && bps >= 1 && bps <= 500
      ? ""
      : "Проскальзывание должно быть от 0,01% до 5%.";
  return (
    <div className="shell">
      <header className="header">
        <a className="brand" href="/" aria-label="FluxPool — главная">
          <span className="mark" aria-hidden="true">
            ƒ
          </span>
          FluxPool<span className="edition">УЧЕБНЫЙ AMM</span>
        </a>
        <div className="header-actions">
          <span className="network">
            <i />
            Сеть: Devnet
          </span>
          {account ? (
            <>
              <span className="wallet-address" title={account.address}>
                {short(account.address)}
              </span>
              <button
                className="quiet"
                disabled={busy}
                onClick={() => {
                  if (wallet)
                    void disconnect(wallet).catch((e) =>
                      setNotice(explainError(e)),
                    );
                  setWallet(undefined);
                  setAccount(undefined);
                }}
              >
                Отключить
              </button>
            </>
          ) : (
            <button
              className="wallet-button"
              onClick={() => setPicker(!picker)}
            >
              <Wallet size={16} />
              Подключить кошелёк
            </button>
          )}
        </div>
      </header>
      {picker && (
        <section className="wallet-picker" aria-label="Выбор кошелька">
          <div className="section-title">
            <h2>Подключение кошелька</h2>
            <button
              autoFocus
              className="icon-button"
              aria-label="Закрыть выбор кошелька"
              onClick={() => setPicker(false)}
            >
              <X size={18} />
            </button>
          </div>
          {available.length ? (
            available.map((w) => (
              <button key={w.name} onClick={() => void connectWallet(w)}>
                {w.name}
                <ArrowUpRight size={16} />
              </button>
            ))
          ) : (
            <p>
              Совместимый кошелёк не обнаружен. Установите Phantom или Solflare
              с поддержкой Wallet Standard, выберите Devnet и обновите страницу.
            </p>
          )}
        </section>
      )}
      <main>
        <div className="page-heading">
          <div>
            <p className="eyebrow">ПОСТОЯННОЕ ПРОИЗВЕДЕНИЕ · x × y = k</p>
            <h1>Обмен и ликвидность</h1>
            <p className="subtitle">
              Два токена. Один пул. Все операции — в Solana Devnet.
            </p>
          </div>
          <span className="environment">
            Тестовые активы
            <br />
            <strong>Без реальной стоимости</strong>
          </span>
        </div>
        <details className="pool-settings" open={!pool}>
          <summary>
            Токены пула{" "}
            <span>
              {pool
                ? `${short(pool.mintA)} / ${short(pool.mintB)}`
                : "Укажите адреса Token-2022 mint"}
            </span>
          </summary>
          <form onSubmit={selectPool}>
            <label>
              Адрес первого mint
              <input
                required
                value={mints[0]}
                onChange={(e) => setMints([e.target.value, mints[1]])}
                placeholder="Адрес Token-2022"
                spellCheck={false}
                disabled={busy}
              />
            </label>
            <label>
              Адрес второго mint
              <input
                required
                value={mints[1]}
                onChange={(e) => setMints([mints[0], e.target.value])}
                placeholder="Адрес Token-2022"
                spellCheck={false}
                disabled={busy}
              />
            </label>
            <button disabled={loading || busy} type="submit">
              {loading ? "Загрузка…" : "Загрузить пул"}
            </button>
          </form>
          <p className="hint">
            Порядок A / B определяется адресами mint. Поддерживаются токены без
            расширений и возможности заморозки.
          </p>
        </details>
        <section
          className="overview"
          aria-label="Состояние пула"
          aria-busy={loading}
        >
          <div className="pair">
            <div className="token-pair">
              <span>A</span>
              <span>B</span>
            </div>
            <div>
              <h2>Токен A / Токен B</h2>
              {pool ? (
                <a
                  href={explorer(pool.pool, "address")}
                  target="_blank"
                  rel="noreferrer"
                >
                  Пул {short(pool.pool)} <ArrowUpRight size={12} />
                </a>
              ) : (
                <span className="muted">Пул не выбран</span>
              )}
            </div>
          </div>
          <dl className="metrics">
            <div>
              <dt>Резерв токена A</dt>
              <dd>
                {snapshot ? fmt(snapshot.reserveA, snapshot.decimalsA) : "—"}
              </dd>
            </div>
            <div>
              <dt>Резерв токена B</dt>
              <dd>
                {snapshot ? fmt(snapshot.reserveB, snapshot.decimalsB) : "—"}
              </dd>
            </div>
            <div>
              <dt>Комиссия пула</dt>
              <dd>
                0,30<span>%</span>
              </dd>
            </div>
            <div>
              <dt>Общий объём LP</dt>
              <dd>{snapshot ? fmt(snapshot.supply) : "—"}</dd>
            </div>
            <div>
              <dt>Моя позиция · LP</dt>
              <dd>{account && snapshot ? fmt(snapshot.balanceLp) : "—"}</dd>
            </div>
          </dl>
          <button
            className="icon-button refresh"
            aria-label="Обновить балансы"
            onClick={() => void refresh()}
            disabled={!pool || loading || busy}
          >
            <RefreshCw size={16} className={loading ? "spin" : ""} />
          </button>
        </section>
        {snapshot && !snapshot.initialized && (
          <div className="initialization">
            <div>
              <strong>Пул ещё не инициализирован</strong>
              <p>
                Создайте PDA, хранилища токенов и LP mint. Кошелёк оплатит их
                создание в Devnet.
              </p>
            </div>
            <button disabled={busy} onClick={() => void transact("initialize")}>
              {account ? "Создать пул" : "Подключить кошелёк"}
            </button>
          </div>
        )}
        <div className="workspace">
          <section className="trade-panel">
            <div className="section-title">
              <h2>Обмен</h2>
              <span className="section-number">01</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void transact("swap");
              }}
            >
              <label className="amount-field">
                <span>
                  Вы отдаёте{" "}
                  <small>
                    Баланс:{" "}
                    {account && snapshot
                      ? fmt(
                          direction ? snapshot.balanceA : snapshot.balanceB,
                          decimalsIn,
                        )
                      : "—"}
                  </small>
                </span>
                <div>
                  <input
                    aria-label="Количество для обмена"
                    aria-invalid={!!amountError}
                    aria-describedby="swap-validation"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={busy}
                  />
                  <strong>Токен {direction ? "A" : "B"}</strong>
                </div>
              </label>
              <p id="swap-validation" className="validation" aria-live="polite">
                {amountError}
              </p>
              <div className="direction">
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Изменить направление обмена"
                  disabled={busy}
                  onClick={() => setDirection(!direction)}
                >
                  <ArrowDownUp size={18} />
                </button>
              </div>
              <div className="amount-field receive">
                <span>Расчётная сумма</span>
                <div>
                  <output>
                    {quote ? fmt(quote.output, decimalsOut) : "0,00"}
                  </output>
                  <strong>Токен {direction ? "B" : "A"}</strong>
                </div>
              </div>
              <dl className="quote">
                <div>
                  <dt>Комиссия · 0,30%</dt>
                  <dd>
                    {quote
                      ? `${fmt(quote.fee, decimalsIn)} ${direction ? "A" : "B"}`
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt>
                    <label htmlFor="slippage">Допустимое проскальзывание</label>
                  </dt>
                  <dd className="slippage">
                    <input
                      id="slippage"
                      inputMode="decimal"
                      value={slippage}
                      onChange={(e) => setSlippage(e.target.value)}
                      disabled={busy}
                    />
                    %
                  </dd>
                </div>
                <div>
                  <dt>Минимум к получению</dt>
                  <dd>
                    {minOut
                      ? `${fmt(minOut, decimalsOut)} ${direction ? "B" : "A"}`
                      : "—"}
                  </dd>
                </div>
              </dl>
              <p className="validation" aria-live="polite">
                {slipError}
              </p>
              <button
                className="primary action"
                disabled={
                  (!!account && disabled) || busy || (!!account && !minOut)
                }
                type="submit"
              >
                {busy
                  ? "Операция выполняется…"
                  : account
                    ? "Обменять"
                    : "Подключить кошелёк"}
                <ArrowUpRight size={18} />
              </button>
              <p className="hint">
                Расчёт по текущим резервам. Итог и минимальную сумму проверяет
                программа.
              </p>
            </form>
          </section>
          <section className="liquidity-panel">
            <div className="section-title">
              <h2>Ликвидность</h2>
              <span className="section-number">02</span>
            </div>
            <div
              className="tabs"
              role="group"
              aria-label="Операция с ликвидностью"
            >
              <button
                aria-pressed={mode === "add"}
                disabled={busy}
                onClick={() => setMode("add")}
              >
                Добавить
              </button>
              <button
                aria-pressed={mode === "remove"}
                disabled={busy}
                onClick={() => setMode("remove")}
              >
                Вывести
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void transact(mode);
              }}
            >
              {mode === "add" ? (
                <>
                  <label className="compact-field">
                    <span>
                      Максимум токена A
                      <small>
                        Баланс:{" "}
                        {account && snapshot
                          ? fmt(snapshot.balanceA, snapshot.decimalsA)
                          : "—"}
                      </small>
                    </span>
                    <input
                      inputMode="decimal"
                      placeholder="0,00"
                      value={amountA}
                      onChange={(e) => setAmountA(e.target.value)}
                      disabled={busy}
                    />
                  </label>
                  <label className="compact-field">
                    <span>
                      Максимум токена B
                      <small>
                        Баланс:{" "}
                        {account && snapshot
                          ? fmt(snapshot.balanceB, snapshot.decimalsB)
                          : "—"}
                      </small>
                    </span>
                    <input
                      inputMode="decimal"
                      placeholder="0,00"
                      value={amountB}
                      onChange={(e) => setAmountB(e.target.value)}
                      disabled={busy}
                    />
                  </label>
                </>
              ) : (
                <label className="compact-field">
                  <span>
                    Сжечь LP
                    <small>
                      Доступно:{" "}
                      {account && snapshot ? fmt(snapshot.balanceLp) : "—"}
                    </small>
                  </span>
                  <input
                    inputMode="decimal"
                    placeholder="0,00"
                    value={lpAmount}
                    onChange={(e) => setLpAmount(e.target.value)}
                    disabled={busy}
                  />
                </label>
              )}
              <dl className="quote liquidity-quote">
                {mode === "add" && (
                  <div>
                    <dt>Вы получите LP</dt>
                    <dd>{liquidity ? fmt(liquidity.shares) : "—"}</dd>
                  </div>
                )}
                <div>
                  <dt>
                    {mode === "add" ? "Будет внесено A" : "Вы получите A"}
                  </dt>
                  <dd>
                    {liquidity ? fmt(liquidity.a, snapshot?.decimalsA) : "—"}
                  </dd>
                </div>
                <div>
                  <dt>
                    {mode === "add" ? "Будет внесено B" : "Вы получите B"}
                  </dt>
                  <dd>
                    {liquidity ? fmt(liquidity.b, snapshot?.decimalsB) : "—"}
                  </dd>
                </div>
              </dl>
              <button
                className="secondary action"
                disabled={
                  (!!account && disabled) ||
                  busy ||
                  (!!account &&
                    (!liquidity || liquidity.shares === 0n || !!slipError))
                }
                type="submit"
              >
                {account
                  ? mode === "add"
                    ? "Добавить ликвидность"
                    : "Вывести ликвидность"
                  : "Подключить кошелёк"}
                <ArrowUpRight size={18} />
              </button>
              <p className="hint">
                {mode === "add"
                  ? "Вносится только нужная пропорция. Комиссии обменов увеличивают резервы LP."
                  : "LP сжигаются, а ваша доля обоих резервов возвращается в кошелёк."}{" "}
                Проскальзывание — {slippage.replace(".", ",")}%.
              </p>
            </form>
          </section>
        </div>
        <section
          className={`transaction ${notice ? "has-error" : ""}`}
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="transaction-icon">
            {notice ? (
              <CircleAlert size={20} />
            ) : busy ? (
              <LoaderCircle className="spin" size={20} />
            ) : tx?.signature ? (
              <Check size={20} />
            ) : (
              <Wallet size={20} />
            )}
          </div>
          <div>
            <p className="eyebrow">
              {tx ? "ПОСЛЕДНЯЯ ТРАНЗАКЦИЯ" : "СТАТУС ПОДКЛЮЧЕНИЯ"}
            </p>
            <strong>
              {notice?.message ??
                tx?.phase ??
                (account
                  ? "Кошелёк подключён. Выберите пул для начала работы."
                  : "Кошелёк не подключён")}
            </strong>
            {tx?.signature && (
              <>
                <p className="signature">{tx.signature}</p>
                <a
                  href={explorer(tx.signature)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Открыть транзакцию в Solana Explorer{" "}
                  <ArrowUpRight size={14} />
                </a>
              </>
            )}
            {notice && (
              <details>
                <summary>Технические детали</summary>
                <pre>{notice.details}</pre>
              </details>
            )}
          </div>
        </section>
      </main>
      <footer>
        <span>FluxPool · учебный проект · Token-2022</span>
        <a
          href={explorer(PROGRAM_ID, "address")}
          target="_blank"
          rel="noreferrer"
        >
          Program ID: {short(PROGRAM_ID)}
          <ArrowUpRight size={12} />
        </a>
        <span>Только Devnet. Без профессионального аудита.</span>
      </footer>
    </div>
  );
}
