// script.js

// --- DOM Element References ---
const arrayContainer = document.getElementById('arrayContainer');
const arraySizeInput = document.getElementById('arraySize');
const arraySizeValueSpan = document.getElementById('arraySizeValue');
const animationSpeedInput = document.getElementById('animationSpeed');
const animationSpeedValueSpan = document.getElementById('animationSpeedValue');
const algorithmSelect = document.getElementById('algorithmSelect');
const generateRandomArrayBtn = document.getElementById('generateRandomArrayBtn');
const useCustomArrayBtn = document.getElementById('useCustomArrayBtn');
const customInputGroup = document.getElementById('customInputGroup');
const customArrayInput = document.getElementById('customArrayInput');
const sortBtn = document.getElementById('sortBtn');
const measureTimeBtn = document.getElementById('measureTimeBtn');
const timeComplexityChartCanvas = document.getElementById('timeComplexityChart');
const chartMessage = document.getElementById('chartMessage');

// --- Global Variables ---
let currentArray = []; // The array of numbers for visualization
let animationSpeedMs = parseInt(animationSpeedInput.value); // Initialized with default from HTML
let arraySize = parseInt(arraySizeInput.value); // Initialized with default from HTML
let isSorting = false; // Flag to prevent multiple sorts/resets during animation
let timeChart = null; // Chart.js instance
let timeData = []; // Data for the time complexity chart
let currentInputMode = 'random'; // 'random' or 'custom'

// --- Constants ---
const MAX_BAR_HEIGHT = 500; // Max height for bars in pixels
const MIN_BAR_HEIGHT = 5;   // Min height for bars in pixels
const BAR_MARGIN = 1; // Margin between bars in pixels
const ALGORITHM_COLORS = {
    bubbleSort: '#8884d8', // Purple
    mergeSort: '#82ca9d',  // Green
    quickSort: '#ffc658',  // Yellow
};
const ALGORITHM_NAMES = {
    bubbleSort: 'Bubble Sort',
    mergeSort: 'Merge Sort',
    quickSort: 'Quick Sort',
};

// --- Utility Functions ---

/**
 * @brief Generates a random integer within a specified interval.
 * @param {number} min The minimum value (inclusive).
 * @param {number} max The maximum value (inclusive).
 * @returns {number} A random integer.
 */
function randomIntFromInterval(min, max) {
    return Math.floor(Math.random() * (max - min + 1) + min);
}

/**
 * @brief Swaps two elements in an array.
 * @param {Array} arr The array.
 * @param {number} i Index of the first element.
 * @param {number} j Index of the second element.
 */
function swap(arr, i, j) {
    [arr[i], arr[j]] = [arr[j], arr[i]];
}

/**
 * @brief Enables/disables control buttons and inputs.
 * @param {boolean} enable True to enable, false to disable.
 */
function toggleControls(enable) {
    generateRandomArrayBtn.disabled = !enable;
    useCustomArrayBtn.disabled = !enable;
    sortBtn.disabled = !enable;
    measureTimeBtn.disabled = !enable;
    animationSpeedInput.disabled = !enable;
    algorithmSelect.disabled = !enable;
    customArrayInput.disabled = !enable; // Disable custom input during sorting

    // Only enable arraySizeInput if in 'random' mode AND not sorting
    arraySizeInput.disabled = !enable || (currentInputMode === 'custom');

    isSorting = !enable; // Update sorting flag
}

/**
 * @brief Resets all bar colors to default.
 */
function resetBarColors() {
    const arrayBars = document.getElementsByClassName('array-bar');
    for (let i = 0; i < arrayBars.length; i++) {
        arrayBars[i].classList.remove('bar-compare', 'bar-swap', 'bar-sorted', 'bar-pivot');
        arrayBars[i].classList.add('bar-default');
    }
}

// --- Array Visualization Functions ---

/**
 * @brief Renders the current array as bars in the visualizer container.
 */
function renderArrayBars() {
    arrayContainer.innerHTML = ''; // Clear existing bars
    // Calculate bar width based on container width, number of bars, and margins
    const totalMarginWidth = currentArray.length * BAR_MARGIN * 2; // Each bar has margin on both sides
    const barWidth = Math.max(2, Math.floor((arrayContainer.offsetWidth - totalMarginWidth) / currentArray.length));

    for (let i = 0; i < currentArray.length; i++) {
        const bar = document.createElement('div');
        bar.classList.add('array-bar', 'bar-default'); // Add default styling
        bar.style.height = `${currentArray[i]}px`;
        bar.style.width = `${barWidth}px`;
        arrayContainer.appendChild(bar);
    }
    resetBarColors(); // Ensure bars are reset to default color
}

/**
 * @brief Toggles between random array generation mode and custom array input mode.
 * @param {string} mode 'random' or 'custom'
 */
function toggleInputMode(mode) {
    if (isSorting) return; // Prevent mode change during sorting

    currentInputMode = mode;

    if (mode === 'random') {
        customInputGroup.style.display = 'none'; // Hide custom input
        generateRandomArrayBtn.classList.add('btn-active');
        useCustomArrayBtn.classList.remove('btn-active');
        arraySizeInput.disabled = false; // Enable slider
        arraySize = parseInt(arraySizeInput.value); // Use slider value for random array size
        generateRandomArray(); // Generate a new random array
    } else { // mode === 'custom'
        customInputGroup.style.display = 'flex'; // Show custom input
        generateRandomArrayBtn.classList.remove('btn-active');
        useCustomArrayBtn.classList.add('btn-active');
        arraySizeInput.disabled = true; // Disable slider
        parseAndRenderCustomArray(); // Attempt to parse current custom input
    }
    // Update span to reflect current array size, especially if custom array changes size
    arraySizeValueSpan.textContent = arraySize; 
}


/**
 * @brief Generates a new random array with current arraySize and re-renders bars.
 */
function generateRandomArray() {
    currentArray = [];
    for (let i = 0; i < arraySize; i++) {
        currentArray.push(randomIntFromInterval(MIN_BAR_HEIGHT, MAX_BAR_HEIGHT));
    }
    renderArrayBars();
    customArrayInput.value = ''; // Clear custom input when generating random
}

/**
 * @brief Parses user-provided input from textarea to create the array and re-renders bars.
 */
function parseAndRenderCustomArray() {
    const inputString = customArrayInput.value;
    const rawNumbers = inputString.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));

    if (rawNumbers.length === 0) {
        // If input is empty, clear array and alert. Don't switch mode automatically.
        currentArray = [];
        arraySize = 0;
        renderArrayBars();
        arraySizeInput.value = arraySize; // Update slider value to 0
        arraySizeValueSpan.textContent = arraySize; // Update span to 0
        return; // Don't alert if just empty, allow user to type
    }
    if (rawNumbers.length > 50) {
        alert('Array length cannot exceed 50 for visualization. Using first 50 elements.');
        rawNumbers.splice(50);
    }
    if (rawNumbers.length < 1) {
        alert('Array must have at least 1 element.');
        currentArray = [];
        arraySize = 0;
        renderArrayBars();
        arraySizeInput.value = arraySize; // Update slider value to 0
        arraySizeValueSpan.textContent = arraySize; // Update span to 0
        return;
    }

    // Validate values are within visualizable range
    const validNumbers = rawNumbers.map(num => {
        if (num < MIN_BAR_HEIGHT) {
            console.warn(`Value ${num} is too small, setting to ${MIN_BAR_HEIGHT}.`);
            return MIN_BAR_HEIGHT;
        }
        if (num > MAX_BAR_HEIGHT) {
            console.warn(`Value ${num} is too large, setting to ${MAX_BAR_HEIGHT}.`);
            return MAX_BAR_HEIGHT;
        }
        return num;
    });

    currentArray = validNumbers;
    arraySize = currentArray.length; // Update arraySize to match custom input length
    arraySizeInput.value = arraySize; // Update slider to reflect custom array size
    arraySizeValueSpan.textContent = arraySize; // Update span
    renderArrayBars();
}


// --- Sorting Algorithm Implementations (Modified for Visualization) ---

/**
 * @brief Bubble Sort algorithm.
 * @param {Array} arr The array to sort (will be mutated for measuring time).
 * @param {Array} animations Array to store animation steps.
 * @param {boolean} isMeasuringTime If true, don't record animations.
 * @returns {Array} The animations array.
 */
function getBubbleSortAnimations(arr, animations, isMeasuringTime = false) {
    const n = arr.length;
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (!isMeasuringTime) {
                // Mark elements being compared
                animations.push({ type: 'compare', indices: [j, j + 1] });
                animations.push({ type: 'compare', indices: [j, j + 1] }); // Revert color
            }
            if (arr[j] > arr[j + 1]) {
                if (!isMeasuringTime) {
                    // Mark elements to be swapped
                    animations.push({ type: 'swap', indices: [j, j + 1] });
                }
                swap(arr, j, j + 1); // Perform the swap
            }
        }
    }
    return animations;
}

/**
 * @brief Merge Sort algorithm.
 * @param {Array} arr The array to sort (will be mutated for measuring time).
 * @param {Array} animations Array to store animation steps.
 * @param {boolean} isMeasuringTime If true, don't record animations.
 * @returns {Array} The animations array.
 */
function getMergeSortAnimations(arr, animations, isMeasuringTime = false) {
    const auxiliaryArray = arr.slice(); // Create a copy for auxiliary operations
    mergeSortHelper(arr, 0, arr.length - 1, auxiliaryArray, animations, isMeasuringTime);
    return animations;
}

function mergeSortHelper(mainArray, startIdx, endIdx, auxiliaryArray, animations, isMeasuringTime) {
    if (startIdx === endIdx) return;
    const middleIdx = Math.floor((startIdx + endIdx) / 2);

    mergeSortHelper(auxiliaryArray, startIdx, middleIdx, mainArray, animations, isMeasuringTime);
    mergeSortHelper(auxiliaryArray, middleIdx + 1, endIdx, mainArray, animations, isMeasuringTime);

    doMerge(mainArray, startIdx, middleIdx, endIdx, auxiliaryArray, animations, isMeasuringTime);
}

function doMerge(mainArray, startIdx, middleIdx, endIdx, auxiliaryArray, animations, isMeasuringTime) {
    let k = startIdx; // Index for mainArray
    let i = startIdx; // Index for left half of auxiliaryArray
    let j = middleIdx + 1; // Index for right half of auxiliaryArray

    while (i <= middleIdx && j <= endIdx) {
        if (!isMeasuringTime) {
            animations.push({ type: 'compare', indices: [i, j] });
            animations.push({ type: 'compare', indices: [i, j] });
        }

        if (auxiliaryArray[i] <= auxiliaryArray[j]) {
            if (!isMeasuringTime) {
                animations.push({ type: 'overwrite', indices: [k, auxiliaryArray[i]] });
            }
            mainArray[k++] = auxiliaryArray[i++];
        } else {
            if (!isMeasuringTime) {
                animations.push({ type: 'overwrite', indices: [k, auxiliaryArray[j]] });
            }
            mainArray[k++] = auxiliaryArray[j++];
        }
    }

    while (i <= middleIdx) {
        if (!isMeasuringTime) {
            animations.push({ type: 'compare', indices: [i, i] });
            animations.push({ type: 'compare', indices: [i, i] });
            animations.push({ type: 'overwrite', indices: [k, auxiliaryArray[i]] });
        }
        mainArray[k++] = auxiliaryArray[i++];
    }

    while (j <= endIdx) {
        if (!isMeasuringTime) {
            animations.push({ type: 'compare', indices: [j, j] });
            animations.push({ type: 'compare', indices: [j, j] });
            animations.push({ type: 'overwrite', indices: [k, auxiliaryArray[j]] });
        }
        mainArray[k++] = auxiliaryArray[j++];
    }
}

/**
 * @brief Quick Sort algorithm.
 * @param {Array} arr The array to sort (will be mutated for measuring time).
 * @param {Array} animations Array to store animation steps.
 * @param {boolean} isMeasuringTime If true, don't record animations.
 * @returns {Array} The animations array.
 */
function getQuickSortAnimations(arr, animations, isMeasuringTime = false) {
    quickSortHelper(arr, 0, arr.length - 1, animations, isMeasuringTime);
    return animations;
}

function quickSortHelper(mainArray, start, end, animations, isMeasuringTime) {
    if (start >= end) return;

    let pivotIndex = partition(mainArray, start, end, animations, isMeasuringTime);

    quickSortHelper(mainArray, start, pivotIndex - 1, animations, isMeasuringTime);
    quickSortHelper(mainArray, pivotIndex + 1, end, animations, isMeasuringTime);
}

function partition(mainArray, start, end, animations, isMeasuringTime) {
    const pivot = mainArray[end];
    let i = start - 1;

    if (!isMeasuringTime) {
        animations.push({ type: 'pivot', indices: [end] }); // Highlight pivot
    }

    for (let j = start; j < end; j++) {
        if (!isMeasuringTime) {
            animations.push({ type: 'compare', indices: [j, end] }); // Compare with pivot
            animations.push({ type: 'compare', indices: [j, end] }); // Revert color
        }

        if (mainArray[j] <= pivot) {
            i++;
            if (!isMeasuringTime) {
                animations.push({ type: 'swap', indices: [i, j] }); // Swap elements
            }
            swap(mainArray, i, j);
        }
    }

    if (!isMeasuringTime) {
        animations.push({ type: 'swap', indices: [i + 1, end] }); // Swap pivot to final position
    }
    swap(mainArray, i + 1, end);

    if (!isMeasuringTime) {
        animations.push({ type: 'pivot', indices: [i + 1] }); // Mark final pivot position
    }

    return i + 1;
}

// --- Main Sorting Logic ---

const algorithmFunctions = {
    bubbleSort: getBubbleSortAnimations,
    mergeSort: getMergeSortAnimations,
    quickSort: getQuickSortAnimations,
};

/**
 * @brief Starts the sorting visualization based on the selected algorithm.
 */
function startSorting() {
    if (isSorting || currentArray.length === 0) {
        if (currentArray.length === 0) {
            alert('Please generate or input an array first!');
        }
        return;
    }
    toggleControls(false); // Disable controls

    // Create a copy of the current array to perform sorting on for animations
    const arrayForSorting = [...currentArray];
    const animations = [];

    const selectedAlgo = algorithmSelect.value;
    const algoFunc = algorithmFunctions[selectedAlgo];

    if (!algoFunc) {
        console.error("Selected algorithm not found!");
        toggleControls(true);
        return;
    }

    // Populate animations array
    algoFunc(arrayForSorting, animations, false); // Pass false for isMeasuringTime

    const arrayBars = document.getElementsByClassName('array-bar');

    // Schedule animations
    for (let i = 0; i < animations.length; i++) {
        const { type, indices, value } = animations[i];

        setTimeout(() => {
            if (type === 'compare') {
                const [barOneIdx, barTwoIdx] = indices;
                if (arrayBars[barOneIdx]) arrayBars[barOneIdx].classList.add('bar-compare');
                if (barTwoIdx !== undefined && arrayBars[barTwoIdx]) {
                    arrayBars[barTwoIdx].classList.add('bar-compare');
                }
                // Revert color after a short delay
                setTimeout(() => {
                    if (arrayBars[barOneIdx]) arrayBars[barOneIdx].classList.remove('bar-compare');
                    if (barTwoIdx !== undefined && arrayBars[barTwoIdx]) {
                        arrayBars[barTwoIdx].classList.remove('bar-compare');
                    }
                }, animationSpeedMs);
            } else if (type === 'swap') {
                const [barOneIdx, barTwoIdx] = indices;
                if (arrayBars[barOneIdx] && arrayBars[barTwoIdx]) {
                    arrayBars[barOneIdx].classList.add('bar-swap');
                    arrayBars[barTwoIdx].classList.add('bar-swap');

                    // Perform visual swap by updating heights
                    const tempHeight = arrayBars[barOneIdx].style.height;
                    arrayBars[barOneIdx].style.height = arrayBars[barTwoIdx].style.height;
                    arrayBars[barTwoIdx].style.height = tempHeight;

                    // Revert color after a short delay
                    setTimeout(() => {
                        if (arrayBars[barOneIdx]) arrayBars[barOneIdx].classList.remove('bar-swap');
                        if (arrayBars[barTwoIdx]) arrayBars[barTwoIdx].classList.remove('bar-swap');
                    }, animationSpeedMs);
                }
            } else if (type === 'overwrite') { // For Merge Sort
                const [barIdx, val] = indices;
                if (arrayBars[barIdx]) {
                    arrayBars[barIdx].style.height = `${val}px`;
                    arrayBars[barIdx].classList.add('bar-sorted'); // Mark as sorted during merge
                    setTimeout(() => {
                        if (arrayBars[barIdx]) arrayBars[barIdx].classList.remove('bar-sorted'); // Revert to default if not final sorted
                    }, animationSpeedMs);
                }
            } else if (type === 'pivot') { // For Quick Sort
                const [barIdx] = indices;
                if (arrayBars[barIdx]) {
                    // Toggle pivot color
                    if (arrayBars[barIdx].classList.contains('bar-pivot')) {
                        arrayBars[barIdx].classList.remove('bar-pivot');
                        arrayBars[barIdx].classList.add('bar-default');
                    } else {
                        arrayBars[barIdx].classList.add('bar-pivot');
                    }
                }
            }

            // Mark all bars as sorted at the very end
            if (i === animations.length - 1) {
                setTimeout(() => {
                    for (let j = 0; j < arrayBars.length; j++) {
                        arrayBars[j].classList.remove('bar-default', 'bar-compare', 'bar-swap', 'bar-pivot');
                        arrayBars[j].classList.add('bar-sorted');
                    }
                    toggleControls(true); // Re-enable controls
                }, animationSpeedMs);
            }
        }, i * animationSpeedMs);
    }
}

// --- Time Complexity Measurement Logic ---

/**
 * @brief Measures the execution time of each algorithm for various array sizes.
 */
function measureTimeComplexities() {
    if (isSorting) return;
    toggleControls(false); // Disable controls during measurement
    chartMessage.textContent = 'Measuring performance... Please wait.';

    const sizesToTest = [100, 500, 1000, 2000, 5000, 10000]; // Array sizes for time complexity
    const results = [];

    // Use a promise-based approach to simulate async work and update UI
    const runMeasurements = () => {
        return new Promise(resolve => {
            let currentSizeIndex = 0;

            const processNextSize = () => {
                if (currentSizeIndex >= sizesToTest.length) {
                    resolve(); // All sizes processed
                    return;
                }

                const size = sizesToTest[currentSizeIndex];
                const dataPoint = { size: size };
                const testArray = Array.from({ length: size }, () => randomIntFromInterval(MIN_BAR_HEIGHT, MAX_BAR_HEIGHT));

                for (const algoKey in algorithmFunctions) {
                    const algoFunc = algorithmFunctions[algoKey];
                    const arrayCopy = [...testArray]; // Fresh copy for each algorithm
                    const startTime = performance.now();
                    algoFunc(arrayCopy, [], true); // Run in non-visual mode
                    const endTime = performance.now();
                    dataPoint[algoKey] = (endTime - startTime).toFixed(2); // Store time in ms
                }
                results.push(dataPoint);
                currentSizeIndex++;

                // Schedule next size measurement
                setTimeout(processNextSize, 10); // Small delay to prevent UI freeze
            };
            processNextSize();
        });
    };

    runMeasurements().then(() => {
        timeData = results;
        updateTimeChart();
        chartMessage.textContent = 'Performance measurement complete.';
        toggleControls(true); // Re-enable controls
    }).catch(error => {
        console.error("Error during time measurement:", error);
        chartMessage.textContent = 'Error during performance measurement.';
        toggleControls(true);
    });
}

// --- Chart.js Integration ---

/**
 * @brief Sets up the initial Chart.js instance.
 */
function setupTimeChart() {
    const ctx = timeComplexityChartCanvas.getContext('2d');
    timeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [], // Array sizes will go here
            datasets: [] // Data for each algorithm will go here
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Algorithm Execution Time vs. Array Size',
                    color: '#e2e8f0', // Light gray
                    font: { size: 18 }
                },
                legend: {
                    labels: {
                        color: '#e2e8f0'
                    }
                },
                tooltip: {
                    backgroundColor: '#2d3748', // Dark background for tooltip
                    titleColor: '#e2e8f0',
                    bodyColor: '#e2e8f0',
                    borderColor: '#60a5fa',
                    borderWidth: 1,
                    cornerRadius: 8,
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Array Size',
                        color: '#e2e8f0'
                    },
                    ticks: {
                        color: '#cbd5e0'
                    },
                    grid: {
                        color: '#4a5568' // Gray grid lines
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Time (ms)',
                        color: '#e2e8f0'
                    },
                    ticks: {
                        color: '#cbd5e0'
                    },
                    grid: {
                        color: '#4a5568'
                    }
                }
            }
        }
    });
}

/**
 * @brief Updates the Chart.js instance with new time data.
 */
function updateTimeChart() {
    if (!timeChart) {
        setupTimeChart(); // Initialize if not already
    }

    // Extract labels (array sizes)
    timeChart.data.labels = timeData.map(d => d.size);

    // Create datasets for each algorithm
    const newDatasets = Object.keys(algorithmFunctions).map((algoKey, index) => {
        return {
            label: ALGORITHM_NAMES[algoKey],
            data: timeData.map(d => d[algoKey]),
            borderColor: ALGORITHM_COLORS[algoKey],
            backgroundColor: ALGORITHM_COLORS[algoKey] + '40', // Semi-transparent fill
            fill: false,
            tension: 0.1, // Smooth lines
            pointRadius: 4,
            pointBackgroundColor: ALGORITHM_COLORS[algoKey],
            pointBorderColor: '#fff',
            pointHoverRadius: 6,
        };
    });

    timeChart.data.datasets = newDatasets;
    timeChart.update(); // Redraw the chart
    chartMessage.textContent = timeData.length > 0 ? 'Performance comparison of sorting algorithms.' : 'Click "Measure Time Complexity" to see performance graphs.';
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    // Initial setup: default to random array generation
    arraySizeInput.value = 20; // Set default value for slider
    arraySize = 20; // Set default array size
    arraySizeValueSpan.textContent = arraySize; // Update span
    
    animationSpeedInput.value = 50; // Set default animation speed
    animationSpeedMs = 50;
    animationSpeedValueSpan.textContent = animationSpeedMs;

    toggleInputMode('random'); // Initialize in random mode
    setupTimeChart(); // Setup chart canvas
});

arraySizeInput.addEventListener('input', () => {
    // Only update array and render if in random mode
    if (currentInputMode === 'random') {
        arraySize = parseInt(arraySizeInput.value);
        arraySizeValueSpan.textContent = arraySize;
        generateRandomArray();
    }
});

animationSpeedInput.addEventListener('input', () => {
    animationSpeedMs = parseInt(animationSpeedInput.value);
    animationSpeedValueSpan.textContent = animationSpeedMs;
});

generateRandomArrayBtn.addEventListener('click', () => toggleInputMode('random'));
useCustomArrayBtn.addEventListener('click', () => toggleInputMode('custom'));

// When user types in custom array input, try to render it live
customArrayInput.addEventListener('input', () => {
    if (currentInputMode === 'custom') {
        parseAndRenderCustomArray();
    }
});

sortBtn.addEventListener('click', startSorting);
measureTimeBtn.addEventListener('click', measureTimeComplexities);

// Initial call to update chart message if no data is present
updateTimeChart();