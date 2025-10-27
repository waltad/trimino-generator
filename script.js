// Stan aplikacji
let pairs = [
    { id: 1, left: '', right: '' },
    { id: 2, left: '', right: '' },
    { id: 3, left: '', right: '' }
];
let layoutType = 'star'; // 'star' (12) lub 'hexagon' (30)
let nextId = 4;

// Elementy DOM
const starBtn = document.getElementById('starBtn');
const hexagonBtn = document.getElementById('hexagonBtn');
const pairsList = document.getElementById('pairsList');
const addPairBtn = document.getElementById('addPairBtn');
const resetBtn = document.getElementById('resetBtn');
const generateBtn = document.getElementById('generateBtn');
const pairCount = document.getElementById('pairCount');
const maxPairs = document.getElementById('maxPairs');

// Inicjalizacja
document.addEventListener('DOMContentLoaded', () => {
    renderPairs();
    updateCounters();
});

// Obsługa przycisku Gwiazda
starBtn.addEventListener('click', () => {
    layoutType = 'star';
    starBtn.classList.add('active');
    hexagonBtn.classList.remove('active');
    updateCounters();
    updateAddButton();
});

// Obsługa przycisku Sześciokąt
hexagonBtn.addEventListener('click', () => {
    layoutType = 'hexagon';
    hexagonBtn.classList.add('active');
    starBtn.classList.remove('active');
    updateCounters();
    updateAddButton();
});

// Dodawanie pary
addPairBtn.addEventListener('click', () => {
    const max = layoutType === 'star' ? 12 : 30;
    if (pairs.length < max) {
        pairs.push({ id: nextId++, left: '', right: '' });
        renderPairs();
        updateCounters();
        updateAddButton();
    }
});

// Reset par
resetBtn.addEventListener('click', () => {
    if (confirm('Czy na pewno chcesz zresetować wszystkie pary?')) {
        pairs = [
            { id: 1, left: '', right: '' },
            { id: 2, left: '', right: '' },
            { id: 3, left: '', right: '' }
        ];
        nextId = 4;
        renderPairs();
        updateCounters();
        updateAddButton();
    }
});

// Generowanie PDF
generateBtn.addEventListener('click', () => {
    const triangles = generateTriangles();
    if (triangles.length === 0) {
        alert('Wprowadź co najmniej 3 wypełnione pary danych!');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    const content = generatePrintableHTML(triangles);
    
    printWindow.document.write(content);
    printWindow.document.close();
    
    setTimeout(() => {
        printWindow.print();
    }, 250);
});

// Renderowanie listy par
function renderPairs() {
    pairsList.innerHTML = '';
    
    pairs.forEach((pair, index) => {
        const pairItem = document.createElement('div');
        pairItem.className = 'pair-item';
        
        pairItem.innerHTML = `
            <span class="pair-number">${index + 1}.</span>
            <input 
                type="text" 
                class="pair-input" 
                placeholder="Lewa strona pary" 
                value="${pair.left}"
                data-id="${pair.id}"
                data-field="left"
            >
            <span class="pair-separator">↔</span>
            <input 
                type="text" 
                class="pair-input" 
                placeholder="Prawa strona pary" 
                value="${pair.right}"
                data-id="${pair.id}"
                data-field="right"
            >
            <button class="delete-btn" data-id="${pair.id}" ${pairs.length <= 3 ? 'disabled' : ''}>
                🗑️
            </button>
        `;
        
        pairsList.appendChild(pairItem);
    });
    
    // Dodanie event listenerów do inputów
    document.querySelectorAll('.pair-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const id = parseInt(e.target.dataset.id);
            const field = e.target.dataset.field;
            const value = e.target.value;
            updatePair(id, field, value);
        });
    });
    
    // Dodanie event listenerów do przycisków usuwania
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            removePair(id);
        });
    });
}

// Aktualizacja pary
function updatePair(id, field, value) {
    const pair = pairs.find(p => p.id === id);
    if (pair) {
        pair[field] = value;
    }
}

// Usuwanie pary
function removePair(id) {
    if (pairs.length > 3) {
        pairs = pairs.filter(p => p.id !== id);
        renderPairs();
        updateCounters();
        updateAddButton();
    }
}

// Aktualizacja liczników
function updateCounters() {
    pairCount.textContent = pairs.length;
    maxPairs.textContent = layoutType === 'star' ? '12' : '30';
}

// Aktualizacja przycisku dodawania
function updateAddButton() {
    const max = layoutType === 'star' ? 12 : 30;
    if (pairs.length >= max) {
        addPairBtn.disabled = true;
        addPairBtn.style.display = 'none';
    } else {
        addPairBtn.disabled = false;
        addPairBtn.style.display = 'block';
    }
}

// Generowanie trójkątów
function generateTriangles() {
    const triangleCount = layoutType === 'star' ? 12 : 30;
    const filledPairs = pairs.filter(p => p.left.trim() && p.right.trim());
    
    if (filledPairs.length < 3) {
        return [];
    }
    
    const triangles = [];
    const allValues = [];
    
    // Zbieranie wszystkich wartości z par
    filledPairs.forEach(p => {
        allValues.push(p.left, p.right);
    });
    
    // Generowanie trójkątów z losowym przypisaniem wartości
    for (let i = 0; i < triangleCount; i++) {
        const triangle = {
            id: i,
            side1: allValues[Math.floor(Math.random() * allValues.length)],
            side2: allValues[Math.floor(Math.random() * allValues.length)],
            side3: allValues[Math.floor(Math.random() * allValues.length)]
        };
        triangles.push(triangle);
    }
    
    return triangles;
}

// Generowanie HTML do druku
function generatePrintableHTML(triangles) {
    const triangleSize = layoutType === 'star' ? 120 : 80;
    const rows = layoutType === 'star' ? 4 : 6;
    const cols = layoutType === 'star' ? 3 : 5;
    
    let trianglesHTML = '';
    let index = 0;
    
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (index >= triangles.length) break;
            
            const t = triangles[index];
            const x = col * (triangleSize * 0.866) + 50;
            const y = row * (triangleSize * 0.75) + 50;
            const isUpward = (row + col) % 2 === 0;
            
            trianglesHTML += generateTriangleSVG(t, x, y, triangleSize, isUpward);
            index++;
        }
    }
    
    return `
        <!DOCTYPE html>
        <html lang="pl">
        <head>
            <meta charset="UTF-8">
            <title>Trimino - Układanka</title>
            <style>
                @page { 
                    size: A4; 
                    margin: 10mm; 
                }
                body { 
                    margin: 0; 
                    padding: 20px;
                    font-family: Arial, sans-serif;
                }
                .header {
                    text-align: center;
                    margin-bottom: 20px;
                }
                .header h1 {
                    font-size: 24px;
                    margin: 0 0 10px 0;
                    color: #312e81;
                }
                .header p {
                    font-size: 14px;
                    color: #666;
                    margin: 5px 0;
                }
                svg {
                    display: block;
                    margin: 0 auto;
                }
                text {
                    font-family: Arial, sans-serif;
                    font-size: 10px;
                    text-anchor: middle;
                    fill: #333;
                }
                @media print {
                    body {
                        padding: 0;
                    }
                    .header {
                        margin-bottom: 10px;
                    }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>TRIMINO - Układanka Edukacyjna</h1>
                <p>Ułóż trójkąty tak, aby pasujące pary znajdowały się przy wspólnych bokach</p>
                <p>Liczba trójkątów: ${triangles.length}</p>
            </div>
            <svg width="700" height="${rows * triangleSize * 0.75 + 100}" xmlns="http://www.w3.org/2000/svg">
                ${trianglesHTML}
            </svg>
        </body>
        </html>
    `;
}

// Generowanie SVG pojedynczego trójkąta
function generateTriangleSVG(triangle, x, y, size, isUpward) {
    const height = size * Math.sqrt(3) / 2;
    
    let points, text1Pos, text2Pos, text3Pos, text1Rot, text2Rot, text3Rot;
    
    if (isUpward) {
        // Trójkąt skierowany wierzchołkiem do góry
        points = `${x},${y + height} ${x + size/2},${y} ${x + size},${y + height}`;
        text1Pos = { x: x + size/2, y: y + height - 10 };
        text2Pos = { x: x + size/4, y: y + height/2 };
        text3Pos = { x: x + 3*size/4, y: y + height/2 };
        text1Rot = 0;
        text2Rot = -60;
        text3Rot = 60;
    } else {
        // Trójkąt skierowany wierzchołkiem w dół
        points = `${x},${y} ${x + size/2},${y + height} ${x + size},${y}`;
        text1Pos = { x: x + size/2, y: y + 20 };
        text2Pos = { x: x + size/4, y: y + height/2 };
        text3Pos = { x: x + 3*size/4, y: y + height/2 };
        text1Rot = 0;
        text2Rot = 60;
        text3Rot = -60;
    }
    
    return `
        <polygon points="${points}" fill="white" stroke="black" stroke-width="2"/>
        <text x="${text1Pos.x}" y="${text1Pos.y}" transform="rotate(${text1Rot} ${text1Pos.x} ${text1Pos.y})">${escapeHtml(triangle.side1)}</text>
        <text x="${text2Pos.x}" y="${text2Pos.y}" transform="rotate(${text2Rot} ${text2Pos.x} ${text2Pos.y})">${escapeHtml(triangle.side2)}</text>
        <text x="${text3Pos.x}" y="${text3Pos.y}" transform="rotate(${text3Rot} ${text3Pos.x} ${text3Pos.y})">${escapeHtml(triangle.side3)}</text>
    `;
}

// Escapowanie HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}