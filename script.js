const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('colorPicker');
const colorPreview = document.getElementById('colorPreview');
const toolBtns = document.querySelectorAll('.tool-btn[data-tool]');

let isDrawing = false;
let currentTool = 'freehand';
let startX, startY, snapshot;
let undoStack = [];
let redoStack = [];

// Pen Settings
ctx.lineWidth = 4;
ctx.lineCap = 'round';
ctx.strokeStyle = '#000000';

// Canvas ko pure white background dena zaroori hai, warna snapshot transparent save hota hai
const setCanvasBackground = () => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = ctx.strokeStyle; // Wapas pen color pe set karna
};

// --- TOOL SELECTION ---
toolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector('.active-tool').classList.remove('active-tool');
        btn.classList.add('active-tool');
        currentTool = btn.getAttribute('data-tool');
    });
});

// --- COLOR SELECTION ---
colorPicker.addEventListener('input', (e) => {
    ctx.strokeStyle = e.target.value;
    colorPreview.style.background = e.target.value;
});

// --- DRAWING LOGIC (Fixed for Shapes) ---

canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    startX = e.offsetX;
    startY = e.offsetY;
    
    // Yahan pe path reset karna bohot zaroori hai
    ctx.beginPath(); 
    ctx.moveTo(startX, startY);
    
    // Drawing start karne se pehle snapshot lo
    snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;

    // Agar freehand nahi hai, toh pehle snapshot restore karo
    if (currentTool !== 'freehand') {
        ctx.putImageData(snapshot, 0, 0);
    }

    if (currentTool === 'freehand') {
        ctx.lineTo(e.offsetX, e.offsetY);
        ctx.stroke();
    } 
    else if (currentTool === 'rectangle') {
        let w = e.offsetX - startX;
        let h = e.offsetY - startY;
        ctx.strokeRect(startX, startY, w, h); // Draw Rectangle
    } 
    else if (currentTool === 'circle') {
        ctx.beginPath(); // Naya circle banane ke liye path reset karo
        let radius = Math.sqrt(Math.pow(e.offsetX - startX, 2) + Math.pow(e.offsetY - startY, 2));
        ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
        ctx.stroke(); // Draw Circle
    }
});

const stopDrawing = () => {
    if (isDrawing) {
        isDrawing = false;
        saveState(); // Stack mein save karo
    }
};

canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

// --- UNDO / REDO / CLEAR LOGIC ---

function saveState() {
    undoStack.push(canvas.toDataURL());
    redoStack = []; 
}

function restoreState(stateURL) {
    const img = new Image();
    img.src = stateURL;
    img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
    };
}

document.getElementById('undoBtn').addEventListener('click', () => {
    if (undoStack.length > 1) { // Kam se kam ek blank state honi chahiye
        let currentState = undoStack.pop();
        redoStack.push(currentState);
        restoreState(undoStack[undoStack.length - 1]);
    }
});

document.getElementById('redoBtn').addEventListener('click', () => {
    if (redoStack.length > 0) {
        let nextState = redoStack.pop();
        undoStack.push(nextState);
        restoreState(nextState);
    }
});

document.getElementById('clearBtn').addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setCanvasBackground(); // Wapas white karo
    saveState();
});

// App load hote hi background set karke pehli blank state save karo
window.addEventListener("load", () => {
    setCanvasBackground();
    saveState();
});