// Полный список доступных технологий с иконками и цветами
import {
    FaNodeJs,
    FaHtml5,
    FaCss3Alt,
    FaDocker,
    FaGitAlt,
    FaFigma,
    FaJava
} from "react-icons/fa";

import {
    SiFlutter,
    SiNestjs,
    SiTypescript,
    SiNextdotjs,
    SiPostgresql,
    SiFirebase,
    SiPostman,
    SiReact,
    SiSpringboot,
    SiTailwindcss,
} from "react-icons/si";


export const TECHNOLOGIES = [
    // Programming languages
    { name: "TYPESCRIPT", color: "bg-[#3178C6] hover:bg-[#3178C6]/90", icon: SiTypescript },
    { name: "JAVA", color: "bg-[#ED8B00] hover:bg-[#ED8B00]/90", icon: FaJava },
    
    // Frontend & Mobile
    { name: "HTML", color: "bg-[#e34f26] hover:bg-[#e34f26]/90", icon: FaHtml5 },
    { name: "CSS", color: "bg-[#38bdf8] hover:bg-[#38bdf8]/90", icon: FaCss3Alt },
