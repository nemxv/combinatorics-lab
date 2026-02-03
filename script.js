/**
 * Combinatorics Lab - Основной модуль приложения
 * Профессиональная реализация инструмента для изучения комбинаторики
 */

// Основной объект приложения
const CombinatoricsLab = (function() {
    // Приватные переменные и константы
    const CONFIG = {
        maxN: 10,
        maxK: 5,
        elements: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
        currentCombinationIndex: 0,
        combinations: [],
        operationTypes: {
            permutation: 'permutation',
            permutationRep: 'permutation-rep',
            arrangement: 'arrangement',
            arrangementRep: 'arrangement-rep',
            combination: 'combination',
            combinationRep: 'combination-rep'
        }
    };

    // DOM элементы
    const elements = {
        // Управление
        operationType: null,
        nValue: null,
        nSlider: null,
        kValue: null,
        kSlider: null,
        kControl: null,
        repetitionsSection: null,
        repetitionsList: null,
        addRepetitionBtn: null,
        
        // Кнопки действий
        calculateBtn: null,
        exampleBtn: null,
        resetBtn: null,
        
        // Результаты
        formulaDisplay: null,
        stepByStep: null,
        finalResult: null,
        
        // Визуализация
        elementsDisplay: null,
        combinationsDisplay: null,
        prevBtn: null,
        nextBtn: null,
        currentIndex: null,
        totalCombinations: null,
        
        // Теория и примеры
        theoryContent: null,
        examplesList: null,
        
        // Модальные окна
        helpModal: null,
        aboutModal: null,
        helpBtn: null,
        aboutBtn: null,
        closeModalButtons: null
    };

    // Инициализация приложения
    function init() {
        cacheElements();
        bindEvents();
        setupUI();
        calculate();
        loadExamples();
    }

    // Кэширование DOM элементов
    function cacheElements() {
        elements.operationType = document.getElementById('operationType');
        elements.nValue = document.getElementById('nValue');
        elements.nSlider = document.getElementById('nSlider');
        elements.kValue = document.getElementById('kValue');
        elements.kSlider = document.getElementById('kSlider');
        elements.kControl = document.getElementById('kControl');
        elements.repetitionsSection = document.getElementById('repetitionsSection');
        elements.repetitionsList = document.getElementById('repetitionsList');
        elements.addRepetitionBtn = document.getElementById('addRepetitionBtn');
        
        elements.calculateBtn = document.getElementById('calculateBtn');
        elements.exampleBtn = document.getElementById('exampleBtn');
        elements.resetBtn = document.getElementById('resetBtn');
        
        elements.formulaDisplay = document.getElementById('formulaDisplay');
        elements.stepByStep = document.getElementById('stepByStep');
        elements.finalResult = document.getElementById('finalResult');
        
        elements.elementsDisplay = document.getElementById('elementsDisplay');
        elements.combinationsDisplay = document.getElementById('combinationsDisplay');
        elements.prevBtn = document.getElementById('prevBtn');
        elements.nextBtn = document.getElementById('nextBtn');
        elements.currentIndex = document.getElementById('currentIndex');
        elements.totalCombinations = document.getElementById('totalCombinations');
        
        elements.theoryContent = document.getElementById('theoryContent');
        elements.examplesList = document.getElementById('examplesList');
        
        elements.helpModal = document.getElementById('helpModal');
        elements.aboutModal = document.getElementById('aboutModal');
        elements.helpBtn = document.getElementById('helpBtn');
        elements.aboutBtn = document.getElementById('aboutBtn');
        elements.closeModalButtons = document.querySelectorAll('.close-modal');
    }

    // Привязка событий
    function bindEvents() {
        // Управление параметрами
        elements.operationType.addEventListener('change', handleOperationChange);
        elements.nValue.addEventListener('input', () => syncInputs('n', elements.nValue.value));
        elements.nSlider.addEventListener('input', () => syncInputs('n', elements.nSlider.value));
        elements.kValue.addEventListener('input', () => syncInputs('k', elements.kValue.value));
        elements.kSlider.addEventListener('input', () => syncInputs('k', elements.kSlider.value));
        
        // Кнопки действий
        elements.calculateBtn.addEventListener('click', calculate);
        elements.exampleBtn.addEventListener('click', generateExample);
        elements.resetBtn.addEventListener('click', reset);
        
        // Навигация по комбинациям
        elements.prevBtn.addEventListener('click', showPreviousCombination);
        elements.nextBtn.addEventListener('click', showNextCombination);
        
        // Модальные окна
        elements.helpBtn.addEventListener('click', () => showModal(elements.helpModal));
        elements.aboutBtn.addEventListener('click', () => showModal(elements.aboutModal));
        elements.closeModalButtons.forEach(btn => {
            btn.addEventListener('click', closeAllModals);
        });
        
        // Закрытие модальных окон по клику вне контента
        window.addEventListener('click', (event) => {
            if (event.target.classList.contains('modal')) {
                closeAllModals();
            }
        });
    }

    // Настройка UI при загрузке
    function setupUI() {
        updateUIForOperation();
        updateRepetitionsList();
        loadTheory();
    }

    // Обработчик изменения типа операции
    function handleOperationChange() {
        updateUIForOperation();
        loadTheory();
        calculate();
    }

    // Обновление UI в зависимости от выбранной операции
    function updateUIForOperation() {
        const operation = elements.operationType.value;
        
        // Показываем/скрываем контроль k
        if (operation === CONFIG.operationTypes.permutation || 
            operation === CONFIG.operationTypes.permutationRep) {
            elements.kControl.classList.add('hidden');
        } else {
            elements.kControl.classList.remove('hidden');
        }
        
        // Показываем/скрываем секцию повторений
        if (operation === CONFIG.operationTypes.permutationRep) {
            elements.repetitionsSection.classList.remove('hidden');
            updateRepetitionsList();
        } else {
            elements.repetitionsSection.classList.add('hidden');
        }
        
        // Настраиваем максимальное значение для k
        const n = parseInt(elements.nValue.value);
        const maxK = Math.min(n, CONFIG.maxK);
        elements.kValue.max = maxK;
        elements.kSlider.max = maxK;
        
        if (parseInt(elements.kValue.value) > maxK) {
            elements.kValue.value = maxK;
            elements.kSlider.value = maxK;
        }
    }

    // Синхронизация полей ввода
    function syncInputs(type, value) {
        const n = parseInt(elements.nValue.value);
        let val;
        
        if (type === 'n') {
            val = Math.min(Math.max(parseInt(value) || 1, 1), CONFIG.maxN);
            elements.nValue.value = val;
            elements.nSlider.value = val;
            
            // Обновляем максимальное значение для k
            const maxK = Math.min(val, CONFIG.maxK);
            elements.kValue.max = maxK;
            elements.kSlider.max = maxK;
            
            if (parseInt(elements.kValue.value) > maxK) {
                elements.kValue.value = maxK;
                elements.kSlider.value = maxK;
            }
        } else if (type === 'k') {
            const maxK = Math.min(n, CONFIG.maxK);
            val = Math.min(Math.max(parseInt(value) || 1, 1), maxK);
            elements.kValue.value = val;
            elements.kSlider.value = val;
        }
        
        updateRepetitionsList();
        calculate();
    }

    // Обновление списка повторений
    function updateRepetitionsList() {
        const operation = elements.operationType.value;
        if (operation !== CONFIG.operationTypes.permutationRep) return;
        
        const n = parseInt(elements.nValue.value);
        elements.repetitionsList.innerHTML = '';
        
        for (let i = 0; i < n; i++) {
            const item = document.createElement('div');
            item.className = 'repetition-item';
            item.innerHTML = `
                <label for="rep${i}">Элемент ${CONFIG.elements[i]}:</label>
                <input type="number" id="rep${i}" class="param-input repetition-input" 
                       min="1" max="5" value="${i < 2 ? 2 : 1}">
                <span>раз</span>
            `;
            elements.repetitionsList.appendChild(item);
        }
        
        // Добавляем обработчики событий для полей повторений
        document.querySelectorAll('.repetition-input').forEach(input => {
            input.addEventListener('input', calculate);
        });
    }

    // Основная функция вычислений
    function calculate() {
        const n = parseInt(elements.nValue.value);
        const k = parseInt(elements.kValue.value) || n;
        const operation = elements.operationType.value;
        
        let result, formula, steps;
        
        switch(operation) {
            case CONFIG.operationTypes.permutation:
                result = factorial(n);
                formula = `P(${n}) = ${n}!`;
                steps = generatePermutationSteps(n);
                break;
                
            case CONFIG.operationTypes.permutationRep:
                const repetitions = getRepetitionValues();
                const total = repetitions.reduce((a, b) => a + b, 0);
                result = factorial(total) / repetitions.reduce((acc, val) => acc * factorial(val), 1);
                formula = `P(${total}; ${repetitions.join(', ')}) = ${total}! / (${repetitions.map(r => `${r}!`).join(' × ')})`;
                steps = generatePermutationRepSteps(total, repetitions);
                break;
                
            case CONFIG.operationTypes.arrangement:
                result = factorial(n) / factorial(n - k);
                formula = `A(${n}, ${k}) = ${n}! / (${n - k})!`;
                steps = generateArrangementSteps(n, k);
                break;
                
            case CONFIG.operationTypes.arrangementRep:
                result = Math.pow(n, k);
                formula = `Ā(${n}, ${k}) = ${n}^${k}`;
                steps = generateArrangementRepSteps(n, k);
                break;
                
            case CONFIG.operationTypes.combination:
                result = factorial(n) / (factorial(k) * factorial(n - k));
                formula = `C(${n}, ${k}) = ${n}! / (${k}! × ${n - k}!)`;
                steps = generateCombinationSteps(n, k);
                break;
                
            case CONFIG.operationTypes.combinationRep:
                result = factorial(n + k - 1) / (factorial(k) * factorial(n - 1));
                formula = `C̃(${n}, ${k}) = (${n} + ${k} - 1)! / (${k}! × ${n - 1}!)`;
                steps = generateCombinationRepSteps(n, k);
                break;
        }
        
        updateResults(formula, steps, result);
        updateVisualization(n, k, operation);
    }

    // Получение значений повторений
    function getRepetitionValues() {
        const inputs = document.querySelectorAll('.repetition-input');
        const values = [];
        inputs.forEach(input => values.push(parseInt(input.value) || 1));
        return values;
    }

    // Вычисление факториала
    function factorial(n) {
        if (n <= 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    // Генерация шагов для перестановок
    function generatePermutationSteps(n) {
        const steps = [];
        steps.push(`Формула перестановок: P(n) = n!`);
        steps.push(`Подставляем n = ${n}: P(${n}) = ${n}!`);
        
        let calculation = `${n}! = `;
        let factors = [];
        for (let i = n; i >= 1; i--) {
            factors.push(i);
        }
        calculation += factors.join(' × ');
        steps.push(`Вычисляем факториал: ${calculation}`);
        
        steps.push(`Итоговый результат: P(${n}) = ${factorial(n)}`);
        return steps;
    }

    // Генерация шагов для перестановок с повторениями
    function generatePermutationRepSteps(n, repetitions) {
        const steps = [];
        steps.push(`Формула перестановок с повторениями: P(n; n₁, n₂, ...) = n! / (n₁! × n₂! × ...)`);
        steps.push(`Общее количество элементов: n = ${n}`);
        steps.push(`Количество повторений: ${repetitions.map((r, i) => `n${i+1} = ${r}`).join(', ')}`);
        
        const numerator = factorial(n);
        const denominator = repetitions.reduce((acc, val) => acc * factorial(val), 1);
        
        steps.push(`Вычисляем числитель: ${n}! = ${numerator}`);
        steps.push(`Вычисляем знаменатель: ${repetitions.map(r => `${r}!`).join(' × ')} = ${denominator}`);
        steps.push(`Делим числитель на знаменатель: ${numerator} / ${denominator} = ${numerator / denominator}`);
        
        return steps;
    }

    // Генерация шагов для размещений
    function generateArrangementSteps(n, k) {
        const steps = [];
        steps.push(`Формула размещений: A(n, k) = n! / (n - k)!`);
        steps.push(`Подставляем n = ${n}, k = ${k}: A(${n}, ${k}) = ${n}! / (${n} - ${k})!`);
        
        const numerator = factorial(n);
        const denominator = factorial(n - k);
        
        steps.push(`Вычисляем числитель: ${n}! = ${numerator}`);
        steps.push(`Вычисляем знаменатель: (${n} - ${k})! = ${n - k}! = ${denominator}`);
        steps.push(`Делим числитель на знаменатель: ${numerator} / ${denominator} = ${numerator / denominator}`);
        
        return steps;
    }

    // Генерация шагов для размещений с повторениями
    function generateArrangementRepSteps(n, k) {
        const steps = [];
        steps.push(`Формула размещений с повторениями: Ā(n, k) = n^k`);
        steps.push(`Подставляем n = ${n}, k = ${k}: Ā(${n}, ${k}) = ${n}^${k}`);
        steps.push(`Вычисляем: ${n}^${k} = ${Math.pow(n, k)}`);
        return steps;
    }

    // Генерация шагов для сочетаний
    function generateCombinationSteps(n, k) {
        const steps = [];
        steps.push(`Формула сочетаний: C(n, k) = n! / (k! × (n - k)!)`);
        steps.push(`Подставляем n = ${n}, k = ${k}: C(${n}, ${k}) = ${n}! / (${k}! × ${n - k}!)`);
        
        const numerator = factorial(n);
        const denominator = factorial(k) * factorial(n - k);
        
        steps.push(`Вычисляем числитель: ${n}! = ${numerator}`);
        steps.push(`Вычисляем знаменатель: ${k}! × ${n - k}! = ${factorial(k)} × ${factorial(n - k)} = ${denominator}`);
        steps.push(`Делим числитель на знаменатель: ${numerator} / ${denominator} = ${numerator / denominator}`);
        
        return steps;
    }

    // Генерация шагов для сочетаний с повторениями
    function generateCombinationRepSteps(n, k) {
        const steps = [];
        steps.push(`Формула сочетаний с повторениями: C̃(n, k) = (n + k - 1)! / (k! × (n - 1)!)`);
        steps.push(`Подставляем n = ${n}, k = ${k}: C̃(${n}, ${k}) = (${n} + ${k} - 1)! / (${k}! × ${n - 1}!)`);
        
        const total = n + k - 1;
        const numerator = factorial(total);
        const denominator = factorial(k) * factorial(n - 1);
        
        steps.push(`Вычисляем n + k - 1: ${n} + ${k} - 1 = ${total}`);
        steps.push(`Вычисляем числитель: ${total}! = ${numerator}`);
        steps.push(`Вычисляем знаменатель: ${k}! × ${n - 1}! = ${factorial(k)} × ${factorial(n - 1)} = ${denominator}`);
        steps.push(`Делим числитель на знаменатель: ${numerator} / ${denominator} = ${numerator / denominator}`);
        
        return steps;
    }

    // Обновление результатов на странице
    function updateResults(formula, steps, result) {
        // Обновляем формулу
        elements.formulaDisplay.textContent = formula;
        
        // Обновляем пошаговое решение
        elements.stepByStep.innerHTML = '';
        steps.forEach((step, index) => {
            const stepElement = document.createElement('div');
            stepElement.className = 'step-item';
            stepElement.innerHTML = `<span class="step-number">${index + 1}</span>${step}`;
            elements.stepByStep.appendChild(stepElement);
        });
        
        // Обновляем итоговый результат
        elements.finalResult.textContent = `Результат: ${result.toLocaleString()}`;
    }

    // Обновление визуализации
    function updateVisualization(n, k, operation) {
        updateElementsDisplay(n);
        generateCombinations(n, k, operation);
        updateCombinationsDisplay();
        updateNavigationControls();
    }

    // Отображение элементов
    function updateElementsDisplay(n) {
        elements.elementsDisplay.innerHTML = '';
        for (let i = 0; i < n; i++) {
            const element = document.createElement('div');
            element.className = 'element';
            element.textContent = CONFIG.elements[i];
            elements.elementsDisplay.appendChild(element);
        }
    }

    // Генерация комбинаций
    function generateCombinations(n, k, operation) {
        const elements = CONFIG.elements.slice(0, n);
        CONFIG.combinations = [];
        CONFIG.currentCombinationIndex = 0;
        
        // Для демонстрации генерируем ограниченное количество комбинаций
        if (operation === CONFIG.operationTypes.permutation && n <= 5) {
            CONFIG.combinations = generateAllPermutations(elements);
        } else if (operation === CONFIG.operationTypes.arrangement && n <= 5 && k <= 3) {
            CONFIG.combinations = generateAllArrangements(elements, k);
        } else if (operation === CONFIG.operationTypes.combination && n <= 6 && k <= 3) {
            CONFIG.combinations = generateAllCombinations(elements, k);
        } else {
            CONFIG.combinations = generateSampleCombinations(elements, k, operation);
        }
        
        // Ограничиваем количество комбинаций для отображения
        CONFIG.combinations = CONFIG.combinations.slice(0, 50);
    }

    // Генерация всех перестановок
    function generateAllPermutations(arr) {
        if (arr.length <= 1) return [arr];
        const permutations = [];
        
        for (let i = 0; i < arr.length; i++) {
            const current = arr[i];
            const remaining = [...arr.slice(0, i), ...arr.slice(i + 1)];
            const remainingPerms = generateAllPermutations(remaining);
            
            for (const perm of remainingPerms) {
                permutations.push([current, ...perm]);
            }
        }
        
        return permutations;
    }

    // Генерация всех размещений
    function generateAllArrangements(arr, k) {
        if (k === 0) return [[]];
        if (arr.length === 0) return [];
        
        const arrangements = [];
        for (let i = 0; i < arr.length; i++) {
            const current = arr[i];
            const remaining = [...arr.slice(0, i), ...arr.slice(i + 1)];
            const smallerArrangements = generateAllArrangements(remaining, k - 1);
            
            for (const arrangement of smallerArrangements) {
                arrangements.push([current, ...arrangement]);
            }
        }
        
        return arrangements;
    }

    // Генерация всех сочетаний
    function generateAllCombinations(arr, k) {
        const combinations = [];
        
        function backtrack(start, current) {
            if (current.length === k) {
                combinations.push([...current]);
                return;
            }
            
            for (let i = start; i < arr.length; i++) {
                current.push(arr[i]);
                backtrack(i + 1, current);
                current.pop();
            }
        }
        
        backtrack(0, []);
        return combinations;
    }

    // Генерация примеров комбинаций
    function generateSampleCombinations(arr, k, operation) {
        const samples = [];
        const n = arr.length;
        
        // Генерируем несколько случайных комбинаций
        for (let i = 0; i < Math.min(10, 50); i++) {
            let sample;
            
            if (operation === CONFIG.operationTypes.permutation) {
                sample = [...arr].sort(() => Math.random() - 0.5);
            } else if (operation === CONFIG.operationTypes.arrangement) {
                sample = [];
                const used = new Set();
                while (sample.length < k) {
                    const idx = Math.floor(Math.random() * n);
                    if (!used.has(idx)) {
                        used.add(idx);
                        sample.push(arr[idx]);
                    }
                }
            } else if (operation === CONFIG.operationTypes.combination) {
                sample = [];
                const used = new Set();
                while (sample.length < k) {
                    const idx = Math.floor(Math.random() * n);
                    if (!used.has(idx)) {
                        used.add(idx);
                        sample.push(arr[idx]);
                    }
                }
                sample.sort();
            } else if (operation === CONFIG.operationTypes.arrangementRep) {
                sample = [];
                for (let j = 0; j < k; j++) {
                    const idx = Math.floor(Math.random() * n);
                    sample.push(arr[idx]);
                }
            } else if (operation === CONFIG.operationTypes.combinationRep) {
                sample = [];
                for (let j = 0; j < k; j++) {
                    const idx = Math.floor(Math.random() * n);
                    sample.push(arr[idx]);
                }
                sample.sort();
            }
            
            // Добавляем только уникальные комбинации
            const key = sample.join('');
            if (!samples.some(s => s.join('') === key)) {
                samples.push(sample);
            }
        }
        
        return samples;
    }

    // Отображение текущей комбинации
    function updateCombinationsDisplay() {
        elements.combinationsDisplay.innerHTML = '';
        
        if (CONFIG.combinations.length === 0) {
            elements.combinationsDisplay.textContent = 'Нет комбинаций для отображения';
            return;
        }
        
        const current = CONFIG.combinations[CONFIG.currentCombinationIndex];
        current.forEach(element => {
            const item = document.createElement('div');
            item.className = 'combination-item';
            item.textContent = element;
            elements.combinationsDisplay.appendChild(item);
        });
    }

    // Обновление элементов навигации
    function updateNavigationControls() {
        elements.currentIndex.textContent = CONFIG.currentCombinationIndex + 1;
        elements.totalCombinations.textContent = CONFIG.combinations.length;
        
        elements.prevBtn.disabled = CONFIG.currentCombinationIndex === 0;
        elements.nextBtn.disabled = CONFIG.currentCombinationIndex === CONFIG.combinations.length - 1;
    }

    // Показать предыдущую комбинацию
    function showPreviousCombination() {
        if (CONFIG.currentCombinationIndex > 0) {
            CONFIG.currentCombinationIndex--;
            updateCombinationsDisplay();
            updateNavigationControls();
        }
    }

    // Показать следующую комбинацию
    function showNextCombination() {
        if (CONFIG.currentCombinationIndex < CONFIG.combinations.length - 1) {
            CONFIG.currentCombinationIndex++;
            updateCombinationsDisplay();
            updateNavigationControls();
        }
    }

    // Загрузка теоретической справки
    function loadTheory() {
        const operation = elements.operationType.value;
        let theory = '';
        
        switch(operation) {
            case CONFIG.operationTypes.permutation:
                theory = `
                    <h3>Перестановки (P)</h3>
                    <p>Перестановки — это все возможные способы упорядочить n различных элементов.</p>
                    <p>Количество перестановок вычисляется по формуле факториала:</p>
                    <p><strong>P(n) = n! = 1 × 2 × 3 × ... × n</strong></p>
                    <p>Пример: количество способов расставить 4 книги на полке равно P(4) = 4! = 24.</p>
                `;
                break;
                
            case CONFIG.operationTypes.permutationRep:
                theory = `
                    <h3>Перестановки с повторениями</h3>
                    <p>Когда среди n элементов есть одинаковые, количество различных перестановок уменьшается.</p>
                    <p>Если элемент повторяется n₁ раз, другой — n₂ раз и т.д., формула принимает вид:</p>
                    <p><strong>P(n; n₁, n₂, ...) = n! / (n₁! × n₂! × ...)</strong></p>
                    <p>Пример: количество анаграмм слова "МАМА" равно 4! / (2! × 2!) = 6.</p>
                `;
                break;
                
            case CONFIG.operationTypes.arrangement:
                theory = `
                    <h3>Размещения (A)</h3>
                    <p>Размещения — это упорядоченные выборки k элементов из n.</p>
                    <p>Порядок элементов имеет значение, и каждый элемент может быть выбран только один раз.</p>
                    <p><strong>A(n, k) = n! / (n - k)!</strong></p>
                    <p>Пример: количество способов выбрать председателя, секретаря и казначея из 10 человек равно A(10, 3) = 720.</p>
                `;
                break;
                
            case CONFIG.operationTypes.arrangementRep:
                theory = `
                    <h3>Размещения с повторениями (Ā)</h3>
                    <p>В размещениях с повторениями элементы могут выбираться несколько раз.</p>
                    <p>Количество таких размещений вычисляется по формуле степени:</p>
                    <p><strong>Ā(n, k) = n^k</strong></p>
                    <p>Пример: количество 4-значных PIN-кодов из цифр 0-9 равно Ā(10, 4) = 10⁴ = 10000.</p>
                `;
                break;
                
            case CONFIG.operationTypes.combination:
                theory = `
                    <h3>Сочетания (C)</h3>
                    <p>Сочетания — это неупорядоченные выборки k элементов из n.</p>
                    <p>Порядок элементов не имеет значения, каждый элемент может быть выбран только один раз.</p>
                    <p><strong>C(n, k) = n! / (k! × (n - k)!)</strong></p>
                    <p>Пример: количество способов выбрать 3 книги из 8 равно C(8, 3) = 56.</p>
                `;
                break;
                
            case CONFIG.operationTypes.combinationRep:
                theory = `
                    <h3>Сочетания с повторениями (C̃)</h3>
                    <p>В сочетаниях с повторениями элементы могут выбираться несколько раз.</p>
                    <p>Формула выводится через комбинации без повторений:</p>
                    <p><strong>C̃(n, k) = C(n + k - 1, k)</strong></p>
                    <p>Пример: количество способов купить 5 пирожных 3 видов равно C̃(3, 5) = C(7, 5) = 21.</p>
                `;
                break;
        }
        
        elements.theoryContent.innerHTML = theory;
    }

    // Загрузка примеров
    function loadExamples() {
        const examples = [
            {
                title: "Рассадка за столом",
                description: "Сколько способов рассадить 6 гостей за круглым столом? Ответ: 5! = 120 способов."
            },
            {
                title: "Выбор комитета",
                description: "Сколько способов выбрать комитет из 4 человек из 12 кандидатов? Ответ: C(12, 4) = 495 способов."
            },
            {
                title: "Создание пароля",
                description: "Сколько 6-символьных паролей можно составить из букв A-Z? Ответ: 26⁶ = 308915776 паролей."
            },
            {
                title: "Распределение призов",
                description: "Сколькими способами можно распределить 3 различных приза между 5 участниками? Ответ: A(5, 3) = 60 способов."
            },
            {
                title: "Выбор мороженого",
                description: "Сколько вариантов мороженого из 3 шариков можно составить из 5 вкусов? Ответ: C̃(5, 3) = C(7, 3) = 35 вариантов."
            }
        ];
        
        elements.examplesList.innerHTML = '';
        examples.forEach(example => {
            const item = document.createElement('div');
            item.className = 'example-item';
            item.innerHTML = `
                <div class="example-title">
                    <i class="fas fa-star"></i>
                    ${example.title}
                </div>
                <div class="example-description">${example.description}</div>
            `;
            elements.examplesList.appendChild(item);
        });
    }

    // Генерация случайного примера
    function generateExample() {
        const examples = [
            { n: 4, k: 0, op: 'permutation', desc: 'перестановок 4 элементов' },
            { n: 6, k: 3, op: 'arrangement', desc: 'размещений 3 элементов из 6' },
            { n: 5, k: 2, op: 'combination', desc: 'сочетаний 2 элементов из 5' },
            { n: 3, k: 4, op: 'arrangement-rep', desc: 'размещений с повторениями 4 элементов из 3' },
            { n: 4, k: 3, op: 'combination-rep', desc: 'сочетаний с повторениями 3 элементов из 4' }
        ];
        
        const example = examples[Math.floor(Math.random() * examples.length)];
        
        elements.nValue.value = example.n;
        elements.nSlider.value = example.n;
        
        if (example.k > 0) {
            elements.kValue.value = example.k;
            elements.kSlider.value = example.k;
        }
        
        elements.operationType.value = example.op;
        updateUIForOperation();
        calculate();
        
        // Показываем уведомление
        showNotification(`Загружен пример: ${example.desc}`);
    }

    // Сброс настроек
    function reset() {
        elements.nValue.value = 5;
        elements.nSlider.value = 5;
        elements.kValue.value = 3;
        elements.kSlider.value = 3;
        elements.operationType.value = 'permutation';
        
        updateUIForOperation();
        calculate();
        showNotification('Настройки сброшены');
    }

    // Показ модального окна
    function showModal(modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    // Закрытие всех модальных окон
    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = 'auto';
    }

    // Показ уведомления
    function showNotification(message) {
        // Создаем элемент уведомления
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 1rem 1.5rem;
            border-radius: var(--radius-md);
            box-shadow: var(--shadow-lg);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        // Удаляем уведомление через 3 секунды
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Публичные методы
    return {
        init: init,
        calculate: calculate,
        reset: reset,
        generateExample: generateExample
    };
})();

// Инициализация приложения при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    CombinatoricsLab.init();
    
    // Добавляем стили для анимаций уведомлений
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});