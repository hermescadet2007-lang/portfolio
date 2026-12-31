/* Pictogrammes originaux de la page Inspirations, dessinés pour ce site (aucun logo ni photo d'artiste).
   'Nom exact écrit dans inspirations.txt': 'tracé' ou 'tracé|forme pleine'. (x,y,r) dessine un rond.
   Un nom sans pictogramme reçoit le signe + : rien à faire de plus. */
const PICTOS = {
  'Oliver Beer': 'M12 9v6M8 5v14M16 5v14M4 10v4M20 10v4',
  'Verner Panton': '(12,12,9)(12,12,5)|(12,12,2)',
  'Chourouk Hriech': 'M2 21h20M4 21V9h5v12M9 21V4h6v17M15 21v-9h5v9M12 1v3',
  'Cui Jie': 'M7 21V5l5-3 5 3v16zM7 10h10M7 15h10M7 21l10-6M7 15l10-5M7 10l10-5',
  'Shigeru Ban': '(7,16,4)(17,16,4)(12,7,4)',
  'Antti Lovag': '(9,14,6.500)(18,7,3.500)|(9,14,2)',
  'Coop Himmelb(l)au': 'M6 19h12a4 4 0 0 0 1-8 6 6 0 0 0-12-1 4.500 4.500 0 0 0-1 9z',
  'Le Corbusier': 'M3 5h18v9H3zM6 14v7M12 14v7M18 14v7M6 9.500h12',
  'Charlotte Perriand': 'M3 6l6 8h6l6-5M8 14l-3 6M15 14l3 6M3 20h18',
  'Pierre Paulin': 'M3 19v-6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6zM3 15h18M12 15v4M6 10V6h12v4',
  "By Dav'": 'M5 10h9v12H5zM7.500 10V6H12v4M17 3v2M17 7v2M20.500 2v2M20.500 5v2M20.500 8v2',
  'Birdy Kids': 'M2 13a7.500 7.500 0 0 0 15 1V9l5-1-5-3a4 4 0 0 0-7 3c0 4-3 6-8 5zM8 21v2M12 21v2|(13.500,7.500,1.300)',
  'Banksy': 'M3 4h18v12H11l-5 5v-5H3zM8 10h8',
  'Enki Bilal': 'M13 2a7 7 0 1 0 8 9 6 6 0 0 1-8-9zM2 22h20M5 22v-3M10 22v-3',
  'Cyberpunk: Edgerunners': 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4|M10.500 10.500h3v3h-3z',
  'Star Wars': '(12,12,5.500)M7 14.500C2 18 2 20.500 7 18.500S23 8 21 5c-1-1-4 1-4 1',
  'Andor': 'M5 22V3h14l-5 5 5 5H5',
  'Silo': 'M6 5v14a6 2.500 0 0 0 12 0V5M6 5a6 2.500 0 1 0 12 0 6 2.500 0 1 0-12 0M6 10a6 2.500 0 0 0 12 0M6 14.500a6 2.500 0 0 0 12 0',
  'Severance': '(12,12,9)M12 1v22|M12 3a9 9 0 0 1 0 18z',
  'Abysses': 'M2 7q2.500-4 5 0t5 0 5 0 5 0M2 13q2.500-4 5 0t5 0 5 0 5 0M2 19q2.500-4 5 0t5 0 5 0 5 0',
  'Fullmetal Alchemist: Brotherhood': '(12,12,9)M12 3l7.800 13.500H4.200z(12,12,2.500)',
  'Hunter x Hunter': 'M15 2v13a5 5 0 0 1-10 0v-4l4 4M12 2h6',
  'Evangelion': 'M1 12h6l3-8 4 16 3-8h6',
  'Minecraft': 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10',
  'The Legend of Zelda': '(12,12,9)|M17 7l-3 7-7 3 3-7z',
  'Stray': 'M4 3l4 5h8l4-5v12l-5 6H9l-5-6z|(9,13,1.400)(15,13,1.400)',
  'Marathon': 'M2 8V2h6M16 2h6v6M22 16v6h-6M8 22H2v-6M12 6v4M12 14v4M6 12h4M14 12h4|M11 11h2v2h-2z',
  'Splatoon': 'M12 4c2 0 2 3 4 3s4-1 4 2-3 2-3 4 3 3 1 5-4-1-5 1-1 3-3 2 0-4-2-5-5 1-5-2 3-2 3-4-3-4 0-5 4 1 6-1z|(20,20,1.500)(4,20,1.200)(3.500,4,1.200)',
  'Apple': 'M3 7a3 3 0 0 1 3-3h7a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM16 8h2a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3v-1M6 11l4-4',
  'Nothing': 'M0 0|(4,4,1.500)(12,4,1.500)(20,4,1.500)(4,12,1.500)(8,8,1.500)(16,8,1.500)(12,12,1.500)(20,12,1.500)(8,16,1.500)(16,16,1.500)(4,20,1.500)(12,20,1.500)(20,20,1.500)',
  'Braun': 'M2 5h20v14H2zM13 5v14(17.500,12,2.500)|(5.500,9,.9)(9.500,9,.9)(5.500,12,.9)(9.500,12,.9)(5.500,15,.9)(9.500,15,.9)',
  'THÉA': 'M8 2v6M16 2v6M5 8h14v4a7 7 0 0 1-14 0zM12 19v4',
  'Daft Punk': 'M5 21V11a7 7 0 0 1 14 0v10zM9 21v-3h6v3|M5 10h14v5H5z',
  'Egide': 'M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM12 7v9',
  'loveshy': 'M12 21L3 12a5 5 0 0 1 9-6 5 5 0 0 1 9 6z',
  'ear': 'M5.500 10a6.500 6.500 0 0 1 13 0c0 4-4.500 5-4.500 8.500a3.500 3.500 0 0 1-6.500 1M9.500 10a2.500 2.500 0 0 1 5 0c0 2-3 2-3 4.500',
  'TheFrenchKris': 'M9 2h6v11H9zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8',
  'Tame Impala': 'M9 12C4 9 5 5 8 1M15 12c5-3 4-7 1-11M8 12h8l-1 6-3 4-3-4zM8 12l-5 1M16 12l5 1',
  'The Strokes': '(8,16,5.500)M12 12l7-7M17 3l4 4|(8,16,1.800)',
  'Angèle': 'M11 21C4 20 2 14 2 7c4 1 7 4 9 8zM13 21c7-1 9-7 9-14-4 1-7 4-9 8zM8 4a4 1.500 0 1 0 8 0 4 1.500 0 1 0-8 0',
  'Arcane et League of Legends': 'M12 2l7 7-7 13L5 9zM5 9h14M12 2v20',
  'Indochine': '(12,12,9.500)(12,12,3.500)|(12,12,1.200)',
  'Joe Hisaishi': 'M3 4h18v16H3zM9 14v6M15 14v6|M7 4h4v10H7zM13 4h4v10h-4z',
  'John Williams': 'M9 18V4h11v12|(6.500,18,3)(17.500,16,3)',
};
const picto = nom => {
  const rond = d => d.replace(/\(([\d.]+),([\d.]+),([\d.]+)\)/g, (_, x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`);
  const [trait, plein] = (PICTOS[nom] || 'M12 4v16M4 12h16').split('|').map(rond), s = document.createElement('i');
  s.className = 'picto'; s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${trait}"/>${plein ? `<path class="plein" d="${plein}"/>` : ''}</svg>`;
  return s;
};
