// State management
let pointA = { x: 0, y: 0 };
let pointB = { x: 0, y: 0 };
let answerRevealed = false;
let answerRevealed2 = false;

// State for interactive plotting
let userPointA = { x: null, y: null };
let userPointB = { x: null, y: null };
let draggingPointA = false;
let draggingPointB = false;

// DOM elements - Part 1: Parallelogram method
const pointADisplay = document.getElementById('pointA');
const pointBDisplay = document.getElementById('pointB');
const answerValue = document.getElementById('answerValue');
const answerContainer = document.getElementById('answerContainer');
const revealBtn = document.getElementById('revealBtn');
const newQuestionBtn = document.getElementById('newQuestionBtn');
const canvas = document.getElementById('vectorCanvas');
const ctx = canvas.getContext('2d');

// DOM elements - Part 2: Tip-to-tail method
const pointADisplay2 = document.getElementById('pointA2');
const pointBDisplay2 = document.getElementById('pointB2');
const answerValue2 = document.getElementById('answerValue2');
const answerContainer2 = document.getElementById('answerContainer2');
const revealBtn2 = document.getElementById('revealBtn2');
const newQuestionBtn2 = document.getElementById('newQuestionBtn2');
const canvas2 = document.getElementById('vectorCanvas2');
const ctx2 = canvas2.getContext('2d');

// DOM elements - Part 3: Interactive plotting
const pointADisplay3 = document.getElementById('pointA3');
const pointBDisplay3 = document.getElementById('pointB3');
const canvas3 = document.getElementById('vectorCanvas3');
const ctx3 = canvas3.getContext('2d');
const feedbackText = document.getElementById('feedbackText');
const checkAnswerBtn = document.getElementById('checkAnswerBtn');
const newQuestionBtn3 = document.getElementById('newQuestionBtn3');

// Canvas properties
const canvasWidth = canvas.width;
const canvasHeight = canvas.height;
const centerX = canvasWidth / 2;
const centerY = canvasHeight / 2;
const scale = 25; // pixels per unit

// Canvas 3 properties (same dimensions)
const canvasWidth3 = canvas3.width;
const canvasHeight3 = canvas3.height;
const centerX3 = canvasWidth3 / 2;
const centerY3 = canvasHeight3 / 2;
const pointRadius = 15; // radius for draggable points
const snapDistance = 10; // pixels within which to snap to grid

// Initialize the app
function init() {
    generateNewQuestion();
    setupEventListeners();
}

// Generate random points
function generateNewQuestion() {
    pointA = {
        x: Math.floor(Math.random() * 21) - 10, // -10 to 10
        y: Math.floor(Math.random() * 21) - 10
    };
    pointB = {
        x: Math.floor(Math.random() * 21) - 10,
        y: Math.floor(Math.random() * 21) - 10
    };

    // Reset user points for interactive section
    userPointA = { x: null, y: null };
    userPointB = { x: null, y: null };
    feedbackText.textContent = '';
    feedbackText.className = 'feedback-text';

    // Update display
    updateDisplay();

    // Reset answers for both methods
    answerRevealed = false;
    answerRevealed2 = false;
    answerContainer.style.display = 'none';
    answerContainer2.style.display = 'none';
    revealBtn.textContent = 'Reveal Answer';
    revealBtn2.textContent = 'Reveal Answer';

    // Update graphs
    drawVectors();
    drawVectorsTipToTail();
    drawInteractivePlotting();
}

// Update the displayed points
function updateDisplay() {
    pointADisplay.textContent = `(${pointA.x}, ${pointA.y})`;
    pointBDisplay.textContent = `(${pointB.x}, ${pointB.y})`;
    
    // Also update for second part
    pointADisplay2.textContent = `(${pointA.x}, ${pointA.y})`;
    pointBDisplay2.textContent = `(${pointB.x}, ${pointB.y})`;
    
    // Also update for third part
    pointADisplay3.textContent = `(${pointA.x}, ${pointA.y})`;
    pointBDisplay3.textContent = `(${pointB.x}, ${pointB.y})`;
    
    const sum = {
        x: pointA.x + pointB.x,
        y: pointA.y + pointB.y
    };
    answerValue.textContent = `(${sum.x}, ${sum.y})`;
    answerValue2.textContent = `(${sum.x}, ${sum.y})`;
}

// Reveal/hide answer
function toggleAnswer() {
    answerRevealed = !answerRevealed;
    if (answerRevealed) {
        answerContainer.style.display = 'block';
        revealBtn.textContent = 'Hide Answer';
    } else {
        answerContainer.style.display = 'none';
        revealBtn.textContent = 'Reveal Answer';
    }
    // Redraw the graph when toggling answer
    drawVectors();
}

// Convert screen coordinates from data coordinates
function dataToScreen(dataX, dataY) {
    return {
        x: centerX + dataX * scale,
        y: centerY - dataY * scale  // flip Y because canvas Y goes down
    };
}

// Draw grid lines
function drawGrid() {
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.3)';
    ctx.lineWidth = 1;

    // Draw vertical grid lines
    for (let i = -10; i <= 10; i++) {
        const screenPos = dataToScreen(i, 0);
        ctx.beginPath();
        ctx.moveTo(screenPos.x, 0);
        ctx.lineTo(screenPos.x, canvasHeight);
        ctx.stroke();
    }

    // Draw horizontal grid lines
    for (let i = -10; i <= 10; i++) {
        const screenPos = dataToScreen(0, i);
        ctx.beginPath();
        ctx.moveTo(0, screenPos.y);
        ctx.lineTo(canvasWidth, screenPos.y);
        ctx.stroke();
    }
}

// Draw axes
function drawAxes() {
    const axisColor = '#333';
    ctx.strokeStyle = axisColor;
    ctx.lineWidth = 2;
    ctx.fillStyle = axisColor;
    ctx.font = '14px Arial';

    // Draw X axis
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(canvasWidth, centerY);
    ctx.stroke();

    // Draw Y axis
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, canvasHeight);
    ctx.stroke();

    // Draw arrow heads for axes
    drawArrow(canvasWidth - 10, centerY, canvasWidth, centerY);
    drawArrow(centerX, 10, centerX, 0);

    // Label axes
    ctx.fillStyle = '#666';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'right';
    ctx.fillText('X', canvasWidth - 15, centerY - 10);
    ctx.textAlign = 'left';
    ctx.fillText('Y', centerX + 10, 20);

    // Draw tick marks and numbers
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';

    for (let i = -10; i <= 10; i++) {
        if (i === 0) continue;
        
        // X axis labels
        const xPos = dataToScreen(i, 0);
        ctx.fillText(i.toString(), xPos.x, centerY + 20);
        ctx.fillRect(xPos.x - 1, centerY - 3, 2, 6);

        // Y axis labels
        const yPos = dataToScreen(0, i);
        ctx.textAlign = 'right';
        ctx.fillText(i.toString(), centerX - 10, yPos.y + 4);
        ctx.fillRect(centerX - 3, yPos.y - 1, 6, 2);
    }

    // Draw origin
    ctx.textAlign = 'right';
    ctx.fillText('0', centerX - 10, centerY + 20);
}

// Draw arrow head
function drawArrow(fromX, fromY, toX, toY) {
    const headlen = 10;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
}

// Draw a vector with arrow
function drawVector(startX, startY, endX, endY, color, label, lineWidth = 3) {
    const start = dataToScreen(startX, startY);
    const end = dataToScreen(endX, endY);

    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();

    // Draw arrow head
    const headlen = 12;
    const angle = Math.atan2(end.y - start.y, end.x - start.x);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(end.x, end.y);
    ctx.lineTo(end.x - headlen * Math.cos(angle - Math.PI / 6), end.y - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(end.x - headlen * Math.cos(angle + Math.PI / 6), end.y - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    // Draw label
    const labelX = (start.x + end.x) / 2 + 10;
    const labelY = (start.y + end.y) / 2 - 10;
    ctx.fillStyle = color;
    ctx.font = 'bold 14px Arial';
    ctx.fillText(label, labelX, labelY);
}

// Draw a point on the canvas
function drawPoint(dataX, dataY, color, label) {
    const pos = dataToScreen(dataX, dataY);
    
    // Draw circle
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 5, 0, 2 * Math.PI);
    ctx.fill();

    // Draw label
    ctx.fillStyle = color;
    ctx.font = 'bold 12px Arial';
    ctx.fillText(label, pos.x + 10, pos.y - 10);
}

// Draw parallelogram
function drawParallelogram() {
    const sum = {
        x: pointA.x + pointB.x,
        y: pointA.y + pointB.y
    };

    const origin = dataToScreen(0, 0);
    const pointAScreen = dataToScreen(pointA.x, pointA.y);
    const pointBScreen = dataToScreen(pointB.x, pointB.y);
    const sumScreen = dataToScreen(sum.x, sum.y);

    // Draw dashed lines for parallelogram
    ctx.strokeStyle = 'rgba(150, 150, 150, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);

    // Line from A to sum
    ctx.beginPath();
    ctx.moveTo(pointAScreen.x, pointAScreen.y);
    ctx.lineTo(sumScreen.x, sumScreen.y);
    ctx.stroke();

    // Line from B to sum
    ctx.beginPath();
    ctx.moveTo(pointBScreen.x, pointBScreen.y);
    ctx.lineTo(sumScreen.x, sumScreen.y);
    ctx.stroke();

    ctx.setLineDash([]);
}

// Main draw function for vectors
function drawVectors() {
    // Clear canvas
    ctx.fillStyle = 'rgba(250, 250, 250, 1)';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw grid and axes
    drawGrid();
    drawAxes();

    const sum = {
        x: pointA.x + pointB.x,
        y: pointA.y + pointB.y
    };

    // Draw parallelogram (only if answer is revealed)
    if (answerRevealed) {
        drawParallelogram();
    }

    // Draw vectors from origin
    drawVector(0, 0, pointA.x, pointA.y, '#ff69b4', 'A', 3);
    drawVector(0, 0, pointB.x, pointB.y, '#ff1493', 'B', 3);
    
    // Draw sum vector only if answer is revealed
    if (answerRevealed) {
        drawVector(0, 0, sum.x, sum.y, '#10b981', 'A+B', 3);
    }

    // Draw points
    drawPoint(0, 0, '#000', 'O');
    drawPoint(pointA.x, pointA.y, '#ff69b4', `A(${pointA.x},${pointA.y})`);
    drawPoint(pointB.x, pointB.y, '#ff1493', `B(${pointB.x},${pointB.y})`);
    
    // Draw sum point only if answer is revealed
    if (answerRevealed) {
        drawPoint(sum.x, sum.y, '#10b981', `Sum(${sum.x},${sum.y})`);
    }

    // Draw title
    ctx.fillStyle = '#333';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Vector Addition Visualization', canvasWidth / 2, 30);
}

// Helper function for tip-to-tail canvas drawing
function dataToScreenTTM(dataX, dataY) {
    return {
        x: centerX + dataX * scale,
        y: centerY - dataY * scale
    };
}

// Draw tip-to-tail vectors
function drawVectorsTipToTail() {
    // Clear canvas
    ctx2.fillStyle = 'rgba(250, 250, 250, 1)';
    ctx2.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw grid and axes
    drawGridTTM();
    drawAxesTTM();

    const sum = {
        x: pointA.x + pointB.x,
        y: pointA.y + pointB.y
    };

    // Draw vector A from origin
    drawVectorTTM(0, 0, pointA.x, pointA.y, '#ff69b4', 'A', 3);
    
    // Draw vector B starting from the tip of A
    drawVectorTTM(pointA.x, pointA.y, sum.x, sum.y, '#ff1493', 'B', 3);
    
    // Draw sum vector only if answer is revealed
    if (answerRevealed2) {
        drawVectorTTM(0, 0, sum.x, sum.y, '#10b981', 'A+B', 3);
    }

    // Draw points
    drawPointTTM(0, 0, '#000', 'O');
    drawPointTTM(pointA.x, pointA.y, '#ff69b4', `A`);
    drawPointTTM(sum.x, sum.y, '#ff1493', `B`);
    
    // Draw sum point only if answer is revealed
    if (answerRevealed2) {
        drawPointTTM(sum.x, sum.y, '#10b981', `Sum(${sum.x},${sum.y})`);
    }

    // Draw title
    ctx2.fillStyle = '#333';
    ctx2.font = 'bold 18px Arial';
    ctx2.textAlign = 'center';
    ctx2.fillText('Tip-to-Tail Vector Addition', canvasWidth / 2, 30);
}

// Draw grid for tip-to-tail
function drawGridTTM() {
    ctx2.strokeStyle = 'rgba(200, 200, 200, 0.3)';
    ctx2.lineWidth = 1;

    for (let i = -10; i <= 10; i++) {
        const screenPos = dataToScreenTTM(i, 0);
        ctx2.beginPath();
        ctx2.moveTo(screenPos.x, 0);
        ctx2.lineTo(screenPos.x, canvasHeight);
        ctx2.stroke();
    }

    for (let i = -10; i <= 10; i++) {
        const screenPos = dataToScreenTTM(0, i);
        ctx2.beginPath();
        ctx2.moveTo(0, screenPos.y);
        ctx2.lineTo(canvasWidth, screenPos.y);
        ctx2.stroke();
    }
}

// Draw axes for tip-to-tail
function drawAxesTTM() {
    const axisColor = '#333';
    ctx2.strokeStyle = axisColor;
    ctx2.lineWidth = 2;

    ctx2.beginPath();
    ctx2.moveTo(0, centerY);
    ctx2.lineTo(canvasWidth, centerY);
    ctx2.stroke();

    ctx2.beginPath();
    ctx2.moveTo(centerX, 0);
    ctx2.lineTo(centerX, canvasHeight);
    ctx2.stroke();

    // Draw arrow heads
    drawArrowTTM(canvasWidth - 10, centerY, canvasWidth, centerY);
    drawArrowTTM(centerX, 10, centerX, 0);

    // Label axes
    ctx2.fillStyle = '#666';
    ctx2.font = 'bold 14px Arial';
    ctx2.textAlign = 'right';
    ctx2.fillText('X', canvasWidth - 15, centerY - 10);
    ctx2.textAlign = 'left';
    ctx2.fillText('Y', centerX + 10, 20);

    // Draw tick marks and numbers
    ctx2.fillStyle = '#666';
    ctx2.font = '12px Arial';
    ctx2.textAlign = 'center';

    for (let i = -10; i <= 10; i++) {
        if (i === 0) continue;
        
        const xPos = dataToScreenTTM(i, 0);
        ctx2.fillText(i.toString(), xPos.x, centerY + 20);
        ctx2.fillRect(xPos.x - 1, centerY - 3, 2, 6);

        const yPos = dataToScreenTTM(0, i);
        ctx2.textAlign = 'right';
        ctx2.fillText(i.toString(), centerX - 10, yPos.y + 4);
        ctx2.fillRect(centerX - 3, yPos.y - 1, 6, 2);
    }

    ctx2.textAlign = 'right';
    ctx2.fillText('0', centerX - 10, centerY + 20);
}

// Draw arrow for tip-to-tail
function drawArrowTTM(fromX, fromY, toX, toY) {
    const headlen = 10;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx2.beginPath();
    ctx2.moveTo(toX, toY);
    ctx2.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx2.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx2.closePath();
    ctx2.fill();
}

// Draw vector for tip-to-tail
function drawVectorTTM(startX, startY, endX, endY, color, label, lineWidth = 3) {
    const start = dataToScreenTTM(startX, startY);
    const end = dataToScreenTTM(endX, endY);

    ctx2.strokeStyle = color;
    ctx2.lineWidth = lineWidth;
    ctx2.beginPath();
    ctx2.moveTo(start.x, start.y);
    ctx2.lineTo(end.x, end.y);
    ctx2.stroke();

    const headlen = 12;
    const angle = Math.atan2(end.y - start.y, end.x - start.x);

    ctx2.fillStyle = color;
    ctx2.beginPath();
    ctx2.moveTo(end.x, end.y);
    ctx2.lineTo(end.x - headlen * Math.cos(angle - Math.PI / 6), end.y - headlen * Math.sin(angle - Math.PI / 6));
    ctx2.lineTo(end.x - headlen * Math.cos(angle + Math.PI / 6), end.y - headlen * Math.sin(angle + Math.PI / 6));
    ctx2.closePath();
    ctx2.fill();

    const labelX = (start.x + end.x) / 2 + 10;
    const labelY = (start.y + end.y) / 2 - 10;
    ctx2.fillStyle = color;
    ctx2.font = 'bold 14px Arial';
    ctx2.fillText(label, labelX, labelY);
}

// Draw point for tip-to-tail
function drawPointTTM(dataX, dataY, color, label) {
    const pos = dataToScreenTTM(dataX, dataY);
    
    ctx2.fillStyle = color;
    ctx2.beginPath();
    ctx2.arc(pos.x, pos.y, 5, 0, 2 * Math.PI);
    ctx2.fill();

    ctx2.fillStyle = color;
    ctx2.font = 'bold 12px Arial';
    ctx2.fillText(label, pos.x + 10, pos.y - 10);
}

// Reveal/hide answer for tip-to-tail
function toggleAnswerTTM() {
    answerRevealed2 = !answerRevealed2;
    if (answerRevealed2) {
        answerContainer2.style.display = 'block';
        revealBtn2.textContent = 'Hide Answer';
    } else {
        answerContainer2.style.display = 'none';
        revealBtn2.textContent = 'Reveal Answer';
    }
    drawVectorsTipToTail();
}

// PART 3: INTERACTIVE PLOTTING FUNCTIONS

// Helper to convert data coordinates to screen coordinates for canvas3
function dataToScreenPlot(dataX, dataY) {
    return {
        x: centerX3 + dataX * scale,
        y: centerY3 - dataY * scale
    };
}

// Helper to convert screen coordinates to data coordinates
function screenToDataPlot(screenX, screenY) {
    return {
        x: Math.round((screenX - centerX3) / scale),
        y: Math.round((centerY3 - screenY) / scale)
    };
}

// Draw the interactive plotting canvas
function drawInteractivePlotting() {
    // Clear canvas
    ctx3.fillStyle = 'rgba(250, 250, 250, 1)';
    ctx3.fillRect(0, 0, canvasWidth3, canvasHeight3);

    // Draw grid and axes
    drawGridPlot();
    drawAxesPlot();

    // Draw user points if they exist
    if (userPointA.x !== null && userPointA.y !== null) {
        drawPointPlot(userPointA.x, userPointA.y, '#ff69b4', 'A', true);
    }
    if (userPointB.x !== null && userPointB.y !== null) {
        drawPointPlot(userPointB.x, userPointB.y, '#ff1493', 'B', true);
    }

    // Draw instructions if points not placed
    if (userPointA.x === null || userPointA.y === null || userPointB.x === null || userPointB.y === null) {
        ctx3.fillStyle = '#999';
        ctx3.font = '16px Arial';
        ctx3.textAlign = 'center';
        ctx3.fillText('Drag the dots to place the vectors', canvasWidth3 / 2, 40);
    }

    // Draw title
    ctx3.fillStyle = '#333';
    ctx3.font = 'bold 18px Arial';
    ctx3.textAlign = 'center';
    ctx3.fillText('Interactive Vector Plotting', canvasWidth3 / 2, 30);
}

// Draw grid for plotting
function drawGridPlot() {
    ctx3.strokeStyle = 'rgba(200, 200, 200, 0.3)';
    ctx3.lineWidth = 1;

    for (let i = -10; i <= 10; i++) {
        const screenPos = dataToScreenPlot(i, 0);
        ctx3.beginPath();
        ctx3.moveTo(screenPos.x, 0);
        ctx3.lineTo(screenPos.x, canvasHeight3);
        ctx3.stroke();
    }

    for (let i = -10; i <= 10; i++) {
        const screenPos = dataToScreenPlot(0, i);
        ctx3.beginPath();
        ctx3.moveTo(0, screenPos.y);
        ctx3.lineTo(canvasWidth3, screenPos.y);
        ctx3.stroke();
    }
}

// Draw axes for plotting
function drawAxesPlot() {
    const axisColor = '#333';
    ctx3.strokeStyle = axisColor;
    ctx3.lineWidth = 2;

    ctx3.beginPath();
    ctx3.moveTo(0, centerY3);
    ctx3.lineTo(canvasWidth3, centerY3);
    ctx3.stroke();

    ctx3.beginPath();
    ctx3.moveTo(centerX3, 0);
    ctx3.lineTo(centerX3, canvasHeight3);
    ctx3.stroke();

    // Draw arrow heads
    drawArrowPlot(canvasWidth3 - 10, centerY3, canvasWidth3, centerY3);
    drawArrowPlot(centerX3, 10, centerX3, 0);

    // Label axes
    ctx3.fillStyle = '#666';
    ctx3.font = 'bold 14px Arial';
    ctx3.textAlign = 'right';
    ctx3.fillText('X', canvasWidth3 - 15, centerY3 - 10);
    ctx3.textAlign = 'left';
    ctx3.fillText('Y', centerX3 + 10, 20);

    // Draw tick marks and numbers
    ctx3.fillStyle = '#666';
    ctx3.font = '12px Arial';
    ctx3.textAlign = 'center';

    for (let i = -10; i <= 10; i++) {
        if (i === 0) continue;
        
        const xPos = dataToScreenPlot(i, 0);
        ctx3.fillText(i.toString(), xPos.x, centerY3 + 20);
        ctx3.fillRect(xPos.x - 1, centerY3 - 3, 2, 6);

        const yPos = dataToScreenPlot(0, i);
        ctx3.textAlign = 'right';
        ctx3.fillText(i.toString(), centerX3 - 10, yPos.y + 4);
        ctx3.fillRect(centerX3 - 3, yPos.y - 1, 6, 2);
    }

    ctx3.textAlign = 'right';
    ctx3.fillText('0', centerX3 - 10, centerY3 + 20);
}

// Draw arrow for plotting
function drawArrowPlot(fromX, fromY, toX, toY) {
    const headlen = 10;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx3.beginPath();
    ctx3.moveTo(toX, toY);
    ctx3.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx3.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx3.closePath();
    ctx3.fill();
}

// Draw draggable point for plotting
function drawPointPlot(dataX, dataY, color, label, isDraggable = false) {
    const pos = dataToScreenPlot(dataX, dataY);
    
    // Draw circle
    ctx3.fillStyle = color;
    ctx3.beginPath();
    ctx3.arc(pos.x, pos.y, pointRadius, 0, 2 * Math.PI);
    ctx3.fill();

    // Draw border if draggable
    if (isDraggable) {
        ctx3.strokeStyle = color;
        ctx3.lineWidth = 2;
        ctx3.beginPath();
        ctx3.arc(pos.x, pos.y, pointRadius + 3, 0, 2 * Math.PI);
        ctx3.stroke();
    }

    // Draw label
    ctx3.fillStyle = color;
    ctx3.font = 'bold 14px Arial';
    ctx3.textAlign = 'left';
    ctx3.fillText(`${label}(${dataX},${dataY})`, pos.x + 20, pos.y + 5);
}

// Check if user placed points correctly
function checkAnswer() {
    const tolerance = 0.5; // Allow 0.5 unit tolerance
    
    if (userPointA.x === null || userPointA.y === null || userPointB.x === null || userPointB.y === null) {
        feedbackText.textContent = 'Please place both points A and B on the graph.';
        feedbackText.className = 'feedback-text error';
        return;
    }

    const aCorrect = Math.abs(userPointA.x - pointA.x) <= tolerance && Math.abs(userPointA.y - pointA.y) <= tolerance;
    const bCorrect = Math.abs(userPointB.x - pointB.x) <= tolerance && Math.abs(userPointB.y - pointB.y) <= tolerance;

    if (aCorrect && bCorrect) {
        feedbackText.textContent = '✓ Perfect! Both vectors are plotted correctly!';
        feedbackText.className = 'feedback-text success';
        triggerConfetti();
    } else {
        let errorMsg = 'Not quite right. ';
        if (!aCorrect) {
            errorMsg += `Point A is at (${userPointA.x}, ${userPointA.y}) but should be at (${pointA.x}, ${pointA.y}). `;
        }
        if (!bCorrect) {
            errorMsg += `Point B is at (${userPointB.x}, ${userPointB.y}) but should be at (${pointB.x}, ${pointB.y}).`;
        }
        feedbackText.textContent = errorMsg;
        feedbackText.className = 'feedback-text error';
    }
}

// Mouse down on canvas3
function onMouseDownPlot(e) {
    const rect = canvas3.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Check if clicking on point A
    if (userPointA.x !== null && userPointA.y !== null) {
        const posA = dataToScreenPlot(userPointA.x, userPointA.y);
        const distA = Math.hypot(mouseX - posA.x, mouseY - posA.y);
        if (distA < pointRadius + 5) {
            draggingPointA = true;
            return;
        }
    }

    // Check if clicking on point B
    if (userPointB.x !== null && userPointB.y !== null) {
        const posB = dataToScreenPlot(userPointB.x, userPointB.y);
        const distB = Math.hypot(mouseX - posB.x, mouseY - posB.y);
        if (distB < pointRadius + 5) {
            draggingPointB = true;
            return;
        }
    }

    // If not on existing points, create new one
    const dataCoord = screenToDataPlot(mouseX, mouseY);
    if (Math.abs(dataCoord.x) <= 10 && Math.abs(dataCoord.y) <= 10) {
        if (userPointA.x === null) {
            userPointA = dataCoord;
            draggingPointA = true;
        } else if (userPointB.x === null) {
            userPointB = dataCoord;
            draggingPointB = true;
        }
        drawInteractivePlotting();
    }
}

// Mouse move on canvas3
function onMouseMovePlot(e) {
    if (!draggingPointA && !draggingPointB) return;

    const rect = canvas3.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const dataCoord = screenToDataPlot(mouseX, mouseY);

    if (draggingPointA && Math.abs(dataCoord.x) <= 10 && Math.abs(dataCoord.y) <= 10) {
        userPointA = dataCoord;
        drawInteractivePlotting();
    } else if (draggingPointB && Math.abs(dataCoord.x) <= 10 && Math.abs(dataCoord.y) <= 10) {
        userPointB = dataCoord;
        drawInteractivePlotting();
    }
}

// Mouse up on canvas3
function onMouseUpPlot() {
    draggingPointA = false;
    draggingPointB = false;
}

// CONFETTI ANIMATION
function triggerConfetti() {
    const confettiCanvas = document.getElementById('confetti');
    const confettiCtx = confettiCanvas.getContext('2d');
    
    // Set canvas size
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    
    const particles = [];
    const colors = ['#ff69b4', '#ff1493', '#ffc0cb', '#ffb6c1', '#db7093', '#ff69b4'];
    
    // Create confetti particles
    for (let i = 0; i < 100; i++) {
        particles.push({
            x: Math.random() * confettiCanvas.width,
            y: Math.random() * confettiCanvas.height - confettiCanvas.height,
            vx: (Math.random() - 0.5) * 8,
            vy: Math.random() * 5 + 5,
            size: Math.random() * 10 + 5,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.2,
            color: colors[Math.floor(Math.random() * colors.length)],
            life: 1
        });
    }
    
    // Animation loop
    function animate() {
        // Clear canvas
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
        
        let hasParticles = false;
        
        particles.forEach((particle, index) => {
            if (particle.life <= 0) {
                particles.splice(index, 1);
                return;
            }
            
            hasParticles = true;
            
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vy += 0.2; // gravity
            particle.rotation += particle.rotationSpeed;
            particle.life -= 0.015;
            
            // Draw particle
            confettiCtx.save();
            confettiCtx.globalAlpha = particle.life;
            confettiCtx.translate(particle.x, particle.y);
            confettiCtx.rotate(particle.rotation);
            confettiCtx.fillStyle = particle.color;
            confettiCtx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
            confettiCtx.restore();
        });
        
        if (hasParticles) {
            requestAnimationFrame(animate);
        }
    }
    
    animate();
}

// Setup event listeners
function setupEventListeners() {
    revealBtn.addEventListener('click', toggleAnswer);
    newQuestionBtn.addEventListener('click', generateNewQuestion);
    revealBtn2.addEventListener('click', toggleAnswerTTM);
    newQuestionBtn2.addEventListener('click', generateNewQuestion);
    checkAnswerBtn.addEventListener('click', checkAnswer);
    newQuestionBtn3.addEventListener('click', generateNewQuestion);
    
    // Canvas 3 mouse events
    canvas3.addEventListener('mousedown', onMouseDownPlot);
    canvas3.addEventListener('mousemove', onMouseMovePlot);
    canvas3.addEventListener('mouseup', onMouseUpPlot);
    canvas3.addEventListener('mouseleave', onMouseUpPlot);
}

// Start the app
document.addEventListener('DOMContentLoaded', init);
