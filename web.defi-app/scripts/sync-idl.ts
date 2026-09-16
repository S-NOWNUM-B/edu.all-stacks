import { copyFile } from "node:fs/promises";
await copyFile(
  new URL("../target/idl/amm.json", import.meta.url),
  new URL("../app/src/amm.json", import.meta.url),
);
console.log("IDL клиента обновлён из результата anchor build.");
