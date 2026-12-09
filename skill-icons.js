// Offline artwork for skill labels. Icons are decorative; the adjacent text gives each name.
// Each drawing uses a 32 × 32 coordinate system. Add new drawings by display name.
const skillIcons = (() => {
  const path = (d, fill) => '<path d="' + d + '" fill="' + fill + '"/>';
  const line = (d, color, width = 2) => '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>';
  const circle = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
  const rect = (x,y,w,h,fill,r=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>';
  const label = (value,x,y,size,fill) => '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="'+size+'" fill="'+fill+'">'+value+'</text>';
  const red='#ff796b', cream='#f5d3b0', blue='#64b6e6';
  const pythonHalf='M8 9V6C8 2.8 11 1 16.2 1C21.6 1 24 2.9 24 6.1V12C24 15 21.7 16 18.6 16H12C8.4 16 6.4 18.2 6.4 22H4C1.4 22 0 19.2 0 15.6C0 11.4 1.6 9 5.7 9H16V8H8Z';
  const drawings={
    "C++":path("M16 1L30 9V23L16 31L2 23V9Z","#6295ca")+label("C",12,23,19,"#fff")+label("++",23,19,9,"#fff"),
    TypeScript:rect(2,2,28,28,"#3178c6",2)+label("TS",19,25,16,"#fff"),
    "Node.js":path("M16 1L29 8V24L16 31L3 24V8Z","#559744")+label("JS",16,21,13,"#fff"),
    "React.js":[0,60,120].map(angle=>'<ellipse cx="16" cy="16" rx="14" ry="5.4" fill="none" stroke="#61dafb" stroke-width="1.5" transform="rotate('+angle+' 16 16)"/>').join("")+circle(16,16,2.5,"#61dafb"),
    Django:rect(2,2,28,28,"#0c4b33",4)+label("dj",16,23,23,"#fff"),
    Python:path(pythonHalf,'#4085b5')+circle(12.4,4.6,1.2,'#fff')+'<g transform="rotate(180 16 16)">'+path(pythonHalf,'#ffd451')+circle(12.4,4.6,1.2,'#fff')+'</g>',
    JavaScript:rect(2,2,28,28,'#f7df1e',2)+label('JS',20,26,16,'#181818'),
    CUDA:line('M2 17Q12 4 27 10V22Q14 30 4 19Q12 8 23 14V19Q16 24 11 18Q15 13 19 16','#86c830',2.8),
    PyTorch:line('M17 3L8 12A10 10 0 1 0 24 13','#ee6345',3.6)+circle(23,7,2.4,'#ee6345'),
    TensorFlow:path('M3 10L16 2L29 10L24 13L18 9V28L13 31V12L8 15V11L3 14Z','#ff9a32')+path('M19 14L25 17V22L19 19Z','#ee7700'),
    NumPy:path('M3 10L15 3L29 10L16 18Z','#70b5cf')+path('M3 12L15 19V30L3 23Z','#4d8cac')+path('M17 19L29 12V23L17 30Z','#5484be')+line('M9 7L22 15M22 7L9 15M9 16V26M23 15V26','#172b43',1.2),
    pandas:rect(4,8,4,17,'#a7a3e2')+rect(11,2,4,11,'#bab3ff')+rect(11,15,4,4,'#ffcb16')+rect(11,21,4,8,'#bab3ff')+rect(18,5,4,7,'#bab3ff')+rect(18,14,4,4,'#ec457d')+rect(18,20,4,11,'#bab3ff')+rect(25,7,4,17,'#a7a3e2'),
    OpenCV:line('M12.1 11.5A5.2 5.2 0 1 1 19.9 11.5','#ef534a',3.4)+line('M11.5 18.2A5.2 5.2 0 1 0 13.9 24','#61c95a',3.4)+line('M22.1 17.1A5.2 5.2 0 1 0 28.5 20.2','#577dff',3.4),
    'Generative AI':path('M13 3L15.5 11.5L24 14L15.5 16.5L13 25L10.5 16.5L2 14L10.5 11.5Z',red)+path('M24 19L25.5 23.5L30 25L25.5 26.5L24 31L22.5 26.5L18 25L22.5 23.5Z',cream),
    'Deep Learning':line('M5 9L15 5L26 15L16 26L5 22L15 5M5 9L16 26M5 22L26 15M5 9L26 15',red,1.35)+[[5,9],[5,22],[15,5],[16,26],[26,15]].map(([x,y])=>circle(x,y,2.7,cream)).join(''),
    NLP:line('M4 5H28V22H13L7 28V22H4ZM9 11H23M9 16H19',blue,2),
    'Computer Vision':line('M2 16Q16 0 30 16Q16 32 2 16Z',red)+circle(16,16,5,cream)+circle(16,16,2,'#381f20'),
    'ML Systems':line('M6 7H17V13H25M6 7V24H16M17 13V24',cream)+rect(2,3,8,8,red,1)+rect(22,10,8,8,red,1)+rect(12,21,8,8,red,1),
    'Multimodal AI':line('M2 20V9H13V20ZM3 18L7 14L10 17L12 15M17 20V12M21 23V9M25 19V13M29 17V15',blue)+circle(10,12,1,cream),
    AWS:label('aws',15,19,15,'#f1f2f3')+line('M3 22Q15 29 29 21M24 21L29 20L28 24','#ffad37',1.9),
    Git:'<g transform="rotate(45 16 16)">'+rect(5,5,22,22,'#ec6548',2)+'</g>'+line('M9 7L21 19M13 11V24','#251b18')+[[13,11],[21,19],[13,24]].map(([x,y])=>circle(x,y,2,'#251b18')).join(''),
    GitHub:'<g transform="translate(1 1) scale(1.25)">'+path('M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.725-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.418-1.305.762-1.605-2.665-.305-5.466-1.332-5.466-5.93 0-1.31.469-2.382 1.236-3.222-.124-.303-.536-1.524.118-3.176 0 0 1.008-.323 3.3 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.046.138 3.003.404 2.29-1.553 3.297-1.23 3.297-1.23.655 1.652.243 2.873.12 3.176.77.84 1.235 1.911 1.235 3.222 0 4.61-2.805 5.62-5.475 5.92.43.373.814 1.106.814 2.23 0 1.61-.015 2.91-.015 3.305 0 .32.216.694.825.576C20.565 22.092 24 17.596 24 12.297c0-6.627-5.373-12-12-12','#fafafa')+'</g>',
    Firebase:path('M5 24L9 2L15 13L19 5L26 24L16 31Z','#ffac22')+path('M5 24L15 13L19 5L22 14Z','#f36d22')+path('M5 24L26 9L27 24L16 31Z','#ffcb47'),
    Vercel:path('M16 4L31 28H1Z','#f7f7f7'),
    'Power BI':rect(3,17,7,12,'#f9dc6d',1.5)+rect(11,10,7,19,'#edc348',1.5)+rect(19,3,8,26,'#d7a926',1.5),
    Figma:path('M15 2H10A5 5 0 0 0 10 12H15Z','#f65d49')+path('M15 2H20A5 5 0 0 1 20 12H15Z','#ff998d')+path('M15 12H10A5 5 0 0 0 10 22H15Z','#aa6ef4')+circle(20,17,5,'#33baff')+path('M10 22H15V27A5 5 0 1 1 10 22Z','#26c995'),
    'UI/UX':line('M3 5H29V23H18M3 5V23H10M3 11H29',red)+path('M12 15L23 21L18 22L20 28L16 29L14 23L11 27Z',cream),
    Claude:Array.from({length:13},(_,i)=>'<g transform="rotate('+i*360/13+' 16 16)">'+line('M16 16L'+(14+i%4)+' '+(2+i%3),'#dc9577',2.3)+'</g>').join(''),
    Ollama:line('M6 28L9 19L8 13L7 3Q10 2 13 10L17 9L19 2Q22 2 21 11L24 14L28 16L27 20L22 21L20 28M11 15L13 16M16 22L19 23','#e5dfd8',1.8)+circle(21,14,1.2,'#e5dfd8'),
    MySQL:line('M2 9Q8 4 14 8L18 7L17 10Q23 12 25 18L30 22L25 21L27 25Q19 22 16 17L12 17L8 13L4 12Z','#76bad5',1.8)+circle(8,9,1,'#c3e8f3'),
    MongoDB:path('M16 1C15 6 5 11 8 20C9 24 12 27 16 29C22 26 26 19 23 12C21 7 18 5 16 1Z','#51ae64')+line('M16 8L16 30','#c0df9c',1.4),
    Firestore:path('M3 12L14 5L29 12L18 19Z','#f6b52a')+path('M3 17L9 13L18 18L29 12V17L18 24Z','#fa852a')+path('M10 24L15 20L20 23L15 28Z','#ffd45e')
  };
  // New skills without bespoke artwork still receive a visible code icon.
  const fallback=line('M10 9L3 16L10 23M22 9L29 16L22 23M18 5L14 27',red);
  return name => 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">'+(drawings[name]||fallback)+'</svg>');
})();
