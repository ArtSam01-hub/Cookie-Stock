const recipes = {
    basica: {
        name: "Galleta Básica",
        servings: 12,
        ingredients: [
            { name: "Harina", amount: 200, unit: "g", pricePerUnit: 1.2, packageSize: 1000, packagePrice: 1200 },
            { name: "Azúcar", amount: 150, unit: "g", pricePerUnit: 1, packageSize: 1000, packagePrice: 1000 },
            { name: "Mantequilla", amount: 100, unit: "g", pricePerUnit: 14.32, packageSize: 250, packagePrice: 3580 },
            { name: "Huevos", amount: 1, unit: "unidad", pricePerUnit: 331, packageSize: 1, packagePrice: 331 }
        ]
    },
    chocolate: {
        name: "Galleta Chocolate",
        servings: 16,
        ingredients: [
            { name: "Harina", amount: 250, unit: "g", pricePerUnit: 1.2, packageSize: 1000, packagePrice: 1200 },
            { name: "Azúcar", amount: 150, unit: "g", pricePerUnit: 1, packageSize: 1000, packagePrice: 1000 },
            { name: "Chocolate", amount: 100, unit: "g", pricePerUnit: 6, packageSize: 200, packagePrice: 1200 },
            { name: "Mantequilla", amount: 100, unit: "g", pricePerUnit: 14.32, packageSize: 250, packagePrice: 3580 },
            { name: "Huevos", amount: 1, unit: "unidad", pricePerUnit: 331, packageSize: 1, packagePrice: 331 }
        ]
    },
    redvelvet: {
        name: "Galleta Red Velvet",
        servings: 16,
        ingredients: [
            { name: "Harina", amount: 250, unit: "g", pricePerUnit: 1.2, packageSize: 1000, packagePrice: 1200 },
            { name: "Chocolate", amount: 60, unit: "g", pricePerUnit: 6, packageSize: 200, packagePrice: 1200 },
            { name: "Mantequilla", amount: 100, unit: "g", pricePerUnit: 14.32, packageSize: 250, packagePrice: 3580 },
            { name: "Huevos", amount: 1, unit: "unidad", pricePerUnit: 331, packageSize: 1, packagePrice: 331 },
            { name: "Colorante rojo", amount:5, unit:"gotas", pricePerUnit: 206, packageSize: 500, packagePrice: 3090}
        ]
    }
};

let selectedRecipes = {};

// CREAR LISTA DE RECETAS
function renderRecipeSelector() {
    const container = document.getElementById('recipeSelector');
    container.innerHTML = '';

    Object.entries(recipes).forEach(([key, recipe]) => {
        const saved = selectedRecipes[key] || 0;

        const div = document.createElement('div');
        div.innerHTML = `
            <label>
                ${recipe.name} 
                <input type="number" min="0" value="${saved}" 
                    onchange="updateRecipe('${key}', this.value)">
            </label>
        `;
        container.appendChild(div);
    });
}

// ACTUALIZAR CANTIDAD
function updateRecipe(key, value) {
    selectedRecipes[key] = parseFloat(value) || 0;
    saveData();
    calculateAll();
}

// CALCULAR TODO
function calculateAll() {
    const ingredients = getCombinedIngredients();

    displayIngredients(ingredients);
    displaySummary(ingredients);
    displaySupermarkets(ingredients); // 👈 FALTABA ESTO
}
// UNIR INGREDIENTES
function getCombinedIngredients() {
    const combined = {};

    Object.entries(selectedRecipes).forEach(([key, qty]) => {
        if (qty <= 0) return;

        const recipe = recipes[key];

        recipe.ingredients.forEach(ing => {
            const id = ing.name + "_" + ing.unit; // 👈 clave única

            const total = ing.amount * qty;

            if (!combined[id]) {
                combined[id] = { ...ing, total: 0 };
            }

            combined[id].total += total;
        });
    });

    return Object.values(combined);
}

// MOSTRAR INGREDIENTES
function displayIngredients(ingredients) {
    const container = document.getElementById('ingredientsList');
    container.innerHTML = '';

    ingredients.forEach(ing => {
        const price = ing.total * ing.pricePerUnit;

        const div = document.createElement('div');
        div.className = 'ingredient-item';

        div.innerHTML = `
            <span>${ing.name} (${ing.total.toFixed(1)} ${ing.unit})</span>
            <span>$${price.toFixed(0)}</span>
        `;

        container.appendChild(div);
    });
}

// RESUMEN
function displaySummary(ingredients) {
    const summary = document.getElementById('summary');

    const total = ingredients.reduce((sum, ing) => {
        return sum + (ing.total * ing.pricePerUnit);
    }, 0);

    const totalCookies = Object.entries(selectedRecipes).reduce((sum, [key, qty]) => {
        return sum + (recipes[key].servings * qty);
    }, 0);

    summary.style.display = 'grid';
    summary.innerHTML = `
        <div class="summary-item">
            <div>Total Galletas</div>
            <div>${totalCookies}</div>
        </div>
        <div class="summary-item">
            <div>Costo Total</div>
            <div>$${total.toFixed(0)}</div>
        </div>
        <div class="summary-item">
            <div>Por Galleta</div>
            <div>$${(total / totalCookies || 0).toFixed(0)}</div>
        </div>
    `;
}

// GUARDAR
function saveData() {
    localStorage.setItem('recipesSelected', JSON.stringify(selectedRecipes));
}

// CARGAR
function loadData() {
    const saved = localStorage.getItem('recipesSelected');
    console.log("Cargando:", saved);

    if (saved) {
        selectedRecipes = JSON.parse(saved);
    }
}

// INICIO
document.addEventListener("DOMContentLoaded", () => {
    loadData();
    renderRecipeSelector();
    calculateAll();
});

const supermarkets = {
    jumbo: { name: "Jumbo", priceMultiplier: 1.0 },
    lider: { name: "Líder", priceMultiplier: 0.95 },
    santa: { name: "Santa Isabel", priceMultiplier: 0.98 }
};

function displaySupermarkets(ingredients) {
    const container = document.getElementById('supermarketContainer');
    container.innerHTML = '';

    if (!ingredients || ingredients.length === 0) {
        container.innerHTML = "Sin datos";
        return;
    }

    Object.entries(supermarkets).forEach(([key, market]) => {

        const total = ingredients.reduce((sum, ing) => {
            const packages = Math.ceil(ing.total / ing.packageSize);
            return sum + (packages * ing.packagePrice * market.priceMultiplier);
        }, 0);

        const div = document.createElement('div');
        div.className = 'supermarket-card';

        div.innerHTML = `
            <h3>${market.name}</h3>
            <p>Total: $${total.toFixed(0)}</p>
        `;

        container.appendChild(div);
    });
}