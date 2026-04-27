import { RAW_CLASSES_PINDA } from "./data_pinda";

export const COLORS = {
  fluente: "#064e3b",       // Verde Escuro
  iniciante: "#84cc16",     // Verde Lima
  preLeitor4: "#eab308",    // Amarelo
  preLeitor3: "#f97316",    // Laranja
  preLeitor2: "#ea580c",    // Laranja Escuro
  preLeitor1: "#fecaca",    // Vermelho Suave/Bege
};

/**
 * Redundant constant removed. School data is now aggregated dynamically from class-level data
 * using aggregateMunicipalityData to ensure accurate volumetric weighting.
 */

/**
 * Redundant Pinda constant removed.
 */

/**
 * Aggregates class-level data into school-level data.
 * This ensures that school metrics are properly weighted by actual student counts (voulmetric logic).
 */
export const aggregateMunicipalityData = (classes: any[]) => {
  const aggregated: Record<string, any> = {};
  
  classes.forEach(c => {
    const name = c.escola;
    if (!aggregated[name]) {
      aggregated[name] = {
        previstos: 0,
        avaliados: 0,
        n1Count: 0, n2Count: 0, n3Count: 0, n4Count: 0,
        inicianteCount: 0, fluenteCount: 0
      };
    }
    
    const s = aggregated[name];
    s.previstos += c.previstos;
    s.avaliados += c.avaliados;
    
    // Weighted counts based on actual students (avaliados)
    s.n1Count += (c.n1 * c.avaliados) / 100;
    s.n2Count += (c.n2 * c.avaliados) / 100;
    s.n3Count += (c.n3 * c.avaliados) / 100;
    s.n4Count += (c.n4 * c.avaliados) / 100;
    s.inicianteCount += (c.iniciante * c.avaliados) / 100;
    s.fluenteCount += (c.fluente * c.avaliados) / 100;
  });
  
  const rawData: Record<string, number[]> = {};
  Object.entries(aggregated).forEach(([name, d]: [string, any]) => {
    const a = d.avaliados;
    if (a === 0) {
        rawData[name] = [d.previstos, 0, 0, 0, 0, 0, 0, 0, 0];
        return;
    }
    rawData[name] = [
      d.previstos,
      a,
      Math.round((a / d.previstos) * 100),
      Math.round((d.n1Count / a) * 100),
      Math.round((d.n2Count / a) * 100),
      Math.round((d.n3Count / a) * 100),
      Math.round((d.n4Count / a) * 100),
      Math.round((d.inicianteCount / a) * 100),
      Math.round((d.fluenteCount / a) * 100)
    ];
  });
  
  return rawData;
};

// Transform into expected structure for simpler frontend consumption
export const processSchoolsData = (rawData: Record<string, number[]>) => {
  return Object.entries(rawData).map(([name, values]) => {
    const [previstos, avaliados, participacao, n1, n2, n3, n4, iniciante, fluente] = values;
    
    // IFL Calculation: ((N1*0)+(N2*1)+(N3*2.5)+(N4*4)+(LI*6)+(LF*10))/100
    const iflValue = ((n1 * 0) + (n2 * 1) + (n3 * 2.5) + (n4 * 4) + (iniciante * 6) + (fluente * 10));
    
    return {
      name,
      previstos,
      avaliados,
      participacao,
      n1, n2, n3, n4,
      iniciante,
      fluente,
      leitores: iniciante + fluente,
      ifl: (iflValue / 100).toFixed(1), // Normalized 0-10 for the display
      iflRaw: iflValue / 100,
      detailedLevels: [
        { name: "Nível 1", value: n1 },
        { name: "Nível 2", value: n2 },
        { name: "Nível 3", value: n3 },
        { name: "Nível 4", value: n4 },
        { name: "Leitor Iniciante", value: iniciante },
        { name: "Leitor Fluente", value: fluente }
      ],
      levels: [
        { name: "Pré-leitor", value: n1 + n2 + n3 + n4 },
        { name: "Iniciante", value: iniciante },
        { name: "Fluente", value: fluente }
      ]
    };
  });
};


// RAW_CLASSES_ATIBAIA removed to save space and focus on Pindamonhangaba.
// All municipality data is now managed via MUNICIPALITY_CONFIG.

export const EVOLUTION_LEVELS = ["N1", "N2", "N3", "N4", "LI", "LF"];

export const MOCK_STUDENTS_EVOLUTION = [
  { id: 1, name: "Ana Beatriz Silva", entrada: "N1", s1: "N2", s2: "N3", saida: "N4" },
  { id: 2, name: "Bruno Oliveira", entrada: "N2", s1: "N3", s2: "N4", saida: "LI" },
  { id: 3, name: "Carla Souza", entrada: "N1", s1: "N1", s2: "N2", saida: "N2" },
  { id: 4, name: "Daniel Rocha", entrada: "N3", s1: "N4", s2: "LI", saida: "LF" },
  { id: 5, name: "Elisa Mendonça", entrada: "N4", s1: "LI", s2: "LI", saida: "LF" },
  { id: 6, name: "Fabio Santos", entrada: "N2", s1: "N2", s2: "N1", saida: "N2" },
  { id: 7, name: "Giovanna Lima", entrada: "N1", s1: "N3", s2: "N4", saida: "LF" },
  { id: 8, name: "Heitor Almeida", entrada: "N1", s1: "N4", s2: "LF", saida: "LF" },
  { id: 9, name: "Isabela Costa", entrada: "LI", s1: "LF", s2: "LF", saida: "LF" },
  { id: 10, name: "João Vitor", entrada: "N4", s1: "N4", s2: "N4", saida: "N4" },
];

export const MUNICIPALITY_CONFIG = {
  "Pindamonhangaba": {
    brasao: "/brasao.png",
    ifl_rede: 5.0,
    fluencia_rede: 12.0,
    participation_rede: 97.4,
    schools: processSchoolsData(aggregateMunicipalityData(RAW_CLASSES_PINDA)),
    classes: RAW_CLASSES_PINDA,
    thresholds: { fluente: 40, preTotal: 30 },
    avgDetailed: [
      { name: "Nível 1", value: 5.0 },
      { name: "Nível 2", value: 8.0 },
      { name: "Nível 3", value: 7.0 },
      { name: "Nível 4", value: 29.0 },
      { name: "Leitor Iniciante", value: 39.0 },
      { name: "Leitor Fluente", value: 12.0 }
    ],
    porteConfig: { pequeno: 40, medio: 90 },
    setores: {
      "Setor 1": [
        "ESCOLA MUNICIPAL DR ANDRE FRANCO MONTORO",
        "ESCOLA MUNICIPAL PROFA MARIA APARECIDA ARANTES VASQUES",
        "ESCOLA MUNICIPAL DULCE PEDROSA ROMEIRO GUIMARAES",
        "ESCOLA MUNICIPAL PROFESSORA GILDA PIORINI MOLICA",
        "ESCOLA MUNICIPAL PROFA MARIA ZARA MINE RENOLDI DOS SANTOS",
        "ESCOLA MUNICIPAL PROFESSOR MOACYR DE ALMEIDA",
        "ESCOLA MUNICIPAL PROFESSOR PAULO FREIRE"
      ],
      "Setor 4": [
        "ESCOLA MUNICIPAL PROFA MARIA APARECIDA CAMARGO DE SOUZA",
        "ESCOLA MUNICIPAL PROFESSOR AUGUSTO CESAR RIBEIRO",
        "EM PROFA MARIA MADUREIRA SALGADO DONA MINICA",
        "ESCOLA MUNICIPAL PROFESSOR FELIX ADIB MIGUEL",
        "ESCOLA MUN PADRE MARIO ANTONIO BONOTTI REDENTORISTA",
        "ESCOLA MUNICIPAL PROFESSOR ORLANDO PIRES"
      ],
      "Setor 5": [
        "ESCOLA MUNICIPAL DOUTOR ANGELO PAZ DA SILVA",
        "ESCOLA MUNICIPAL PROFESSOR ELIAS BARGIS MATHIAS",
        "ESCOLA MUNICIPAL JOAO KOLENDA LEMOS",
        "ESCOLA MUNICIPAL PROFA MADALENA CALTABIANO SALUM BENJAMIM",
        "ESCOLA MUNICIPAL PROFA REGINA CELIA MADUREIRA DE SOUZA LIMA",
        "ESCOLA MUNICIPAL VITO ARDITO"
      ],
      "Setor 7": [
        "ESCOLA MUNICIPAL PROFESSOR ALEXANDRE MACHADO SALGADO",
        "ESCOLA MUNICIPAL ARTHUR DE ANDRADE",
        "ESCOLA MUNICIPAL JOAO CESARIO",
        "ESCOLA MUNICIPAL PROFA MARIA HELENA RIBEIRO VILELA",
        "ESCOLA MUNICIPAL PROFESSORA RUTH AZEVEDO ROMEIRO",
        "ESCOLA MUNICIPAL PROFESSORA YVONE APPARECIDA ARANTES CORREA"
      ],
      "Setor 9": [
        "ESCOLA MUNICIPAL DR FRANCISCO DE ASSIS CESAR",
        "ESCOLA MUNICIPAL PROFESSOR JOAQUIM PEREIRA DA SILVA",
        "ESCOLA MUNICIPAL PROF LAURO VICENTE DE AZEVEDO",
        "ESCOLA MUNICIPAL PROFESSOR MARIO DE ASSIS CESAR",
        "ESCOLA MUNICIPAL PROFA RACHEL DE AGUIAR LOBERTO",
        "ESCOLA MUNICIPAL JOSE GONCALVES DA SILVA SEU JUQUINHA"
      ],
      "Setor 10": [
        "ESCOLA MUNICIPAL ABDIAS JUNIOR SANTIAGO E SILVA",
        "ESCOLA MUNICIPAL PROFESSORA ISABEL DO CARMO NOGUEIRA",
        "ESCOLA MUNICIPAL PROFESSORA JULIETA REALE VIEIRA",
        "ESCOLA MUNICIPAL PROFA ODETE CORREA MADUREIRA",
        "ESCOLA MUNICIPAL PADRE ZEZINHO",
        "ESCOLA MUNICIPAL SERAFIM FERREIRA SR SARA"
      ]
    }
  }
};

export const SCHOOLS_DATA = MUNICIPALITY_CONFIG["Pindamonhangaba"].schools;
export const MUNICIPAL_AVERAGE_DETAILED = MUNICIPALITY_CONFIG["Pindamonhangaba"].avgDetailed;
