const fs = require('fs');
const https = require('https');

https.get('https://api.github.com/repos/duerrsimon/bioicons/git/trees/main?recursive=1', { headers: { 'User-Agent': 'node.js' } }, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const tree = JSON.parse(data).tree;
    const icons = tree.filter(t => (t.path.startsWith('static/icons/cc-0/') || t.path.startsWith('static/icons/cc-by-3.0/') || t.path.startsWith('static/icons/cc-by-4.0/')) && t.path.endsWith('.svg'));
    
    // Group by top-level category (e.g. static/icons/cc-0/Animal_Cells/author/icon.svg)
    const grouped = {};
    const allIcons = [];
    for (const icon of icons) {
      const parts = icon.path.split('/');
      if (parts.length >= 5) {
        const cat = parts[3];
        if (!grouped[cat]) grouped[cat] = [];
        const name = parts[parts.length-1].replace('.svg', '');
        const label = name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const entry = {
          id: icon.path,
          label,
          category: cat.replace(/_/g, ' '),
          url: `https://raw.githubusercontent.com/duerrsimon/bioicons/main/${icon.path}`
        };
        grouped[cat].push(entry);
        allIcons.push(entry);
      }
    }

    // Shuffle the array deterministically or randomly so the "All" tab is mixed
    for (let i = allIcons.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allIcons[i], allIcons[j]] = [allIcons[j], allIcons[i]];
    }

    let ts = `// AUTO-GENERATED: Run \`node generate_icons.js\` to update\n\n`;
    ts += `export type BioIconEntry = {\n  id: string;\n  label: string;\n  category: string;\n  url: string;\n};\n\n`;
    ts += `export const BIOICONS_CATALOG: BioIconEntry[] = [\n`;
    for (const icon of allIcons) {
      ts += `  { id: "${icon.id}", label: "${icon.label}", category: "${icon.category}", url: "${icon.url}" },\n`;
    }
    ts += `];\n\n`;
    ts += `export const BIOICON_CATEGORIES = [\n`;
    ts += `  { id: "all", label: "All", emoji: "🔎" },\n`;
    ts += `  { id: "Human physiology", label: "Anatomy", emoji: "🫀" },\n`;
    ts += `  { id: "Cell types", label: "Cells", emoji: "🦠" },\n`;
    ts += `  { id: "Intracellular components", label: "Organelles", emoji: "🔬" },\n`;
    ts += `  { id: "Lab apparatus", label: "Lab", emoji: "🧪" },\n`;
    ts += `  { id: "Nucleic acids", label: "DNA/RNA", emoji: "🧬" },\n`;
    ts += `  { id: "Animals", label: "Animals", emoji: "🐁" },\n`;
    ts += `  { id: "Viruses", label: "Viruses", emoji: "🦠" },\n`;
    ts += `  { id: "Blood Immunology", label: "Immunology", emoji: "🩸" },\n`;
    ts += `  { id: "Neuroscience", label: "Neuroscience", emoji: "🧠" },\n`;
    ts += `  { id: "Oncology", label: "Oncology", emoji: "🎗️" },\n`;
    ts += `  { id: "Microbiology", label: "Micro", emoji: "🧫" },\n`;
    ts += `];\n`;
    fs.writeFileSync('./lib/bioicons-catalog.ts', ts);
    console.log('Done writing catalog!');
  });
});
