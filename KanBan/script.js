// Initial mock data
const initialData = {
    todo: [
        { id: 1, title: 'Create initial project plan' },
        { id: 2, title: 'Design landing page' },
        { id: 3, title: 'Review codebase structure' }
    ],
    inprogress: [
        { id: 4, title: 'Implement authentication' },
        { id: 5, title: 'Set up database schema' },
        { id: 6, title: 'Fix navbar bugs' }
    ],
    done: [
        { id: 7, title: 'Organize project repository' },
        { id: 8, title: 'Write API documentation' }
    ]
};

let cardIdCounter = 9;

// Initialize the board with mock data
function initializeBoard() {
    Object.keys(initialData).forEach(columnId => {
        initialData[columnId].forEach(cardData => {
            createCard(columnId, cardData.title, cardData.id);
        });
    });
    updateAllCounters();
}

// Create a new card element
function createCard(columnId, title, id = null) {
    const cardId = id || cardIdCounter++;
    const cardsContainer = document.getElementById(`${columnId}-cards`);
    
    const card = document.createElement('div');
    card.className = 'card';
    card.draggable = true;
    card.id = `card-${cardId}`;
    card.setAttribute('data-card-id', cardId);
    
    card.innerHTML = `
        <div class="card-content">
            <div class="card-icon"></div>
            <div class="card-title" contenteditable="true" spellcheck="false">${title}</div>
            <button class="delete-btn" onclick="deleteCard(${cardId})" title="Delete card">🗑️</button>
        </div>
    `;
    
    // Add drag event listeners
    card.addEventListener('dragstart', dragStart);
    card.addEventListener('dragend', dragEnd);
    
    // Add inline edit functionality
    const titleElement = card.querySelector('.card-title');
    titleElement.addEventListener('blur', function() {
        if (this.textContent.trim() === '') {
            this.textContent = 'Untitled';
        }
    });
    
    titleElement.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            this.blur();
        }
    });
    
    cardsContainer.appendChild(card);
    return card;
}

// Add a new card to a column
function addNewCard(columnId) {
    const title = prompt('Enter card title:');
    if (title && title.trim() !== '') {
        createCard(columnId, title.trim());
        updateCounter(columnId);
    }
}

// Delete a card
function deleteCard(cardId) {
    const card = document.querySelector(`[data-card-id="${cardId}"]`);
    if (card) {
        const column = card.closest('.column');
        const columnId = column.getAttribute('data-column');
        card.remove();
        updateCounter(columnId);
    }
}

// Update card counter for a specific column
function updateCounter(columnId) {
    const cardsContainer = document.getElementById(`${columnId}-cards`);
    const count = cardsContainer.querySelectorAll('.card').length;
    document.getElementById(`${columnId}-count`).textContent = count;
}

// Update all counters
function updateAllCounters() {
    ['todo', 'inprogress', 'done'].forEach(columnId => {
        updateCounter(columnId);
    });
}

// Drag and Drop functionality
let draggedElement = null;

function dragStart(e) {
    draggedElement = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function dragEnd(e) {
    this.classList.remove('dragging');
}

function allowDrop(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    // Visual feedback: highlight drop zone
    const afterElement = getDragAfterElement(e.currentTarget, e.clientY);
    const container = e.currentTarget;
    
    if (afterElement == null) {
        container.appendChild(draggedElement);
    } else {
        container.insertBefore(draggedElement, afterElement);
    }
}

function drop(e) {
    e.preventDefault();
    
    if (draggedElement) {
        const dropTarget = e.currentTarget;
        const sourceColumn = draggedElement.closest('.column').getAttribute('data-column');
        const targetColumn = dropTarget.closest('.column').getAttribute('data-column');
        
        // Update counters if card moved to different column
        if (sourceColumn !== targetColumn) {
            updateCounter(sourceColumn);
            updateCounter(targetColumn);
        }
    }
    
    return false;
}

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('.card:not(.dragging)')];
    
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        } else {
            return closest;
        }
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// Initialize board on page load
window.addEventListener('DOMContentLoaded', initializeBoard);
