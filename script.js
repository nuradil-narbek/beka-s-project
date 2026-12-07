const barsBox = document.getElementById("bars");
const algoSelect = document.getElementById("algo");
const sizeInput = document.getElementById("size");
const speedInput = document.getElementById("speed");
const targetInput = document.getElementById("target");
const targetBox = document.getElementById("targetBox");
const playBtn = document.getElementById("playBtn");

const complexity = {
  bubble: "O(n²)",
  selection: "O(n²)",
  insertion: "O(n²)",
  linear: "O(n)",
  binary: "O(log n)"
};

let array = [];
let steps = [];
let current = 0;
let timer = null;
let comps = 0;
let swaps = 0;

function randomArray(n) {
  const result = [];
  for (let i = 0; i < n; i++) {
    result.push(Math.floor(Math.random() * 95) + 5);
  }
  return result;
}

function addStep(a, active, sorted, text, found = -1, range = null) {
  steps.push({
    arr: a.slice(),
    active: active,
    sorted: sorted.slice(),
    text: text,
    found: found,
    range: range,
    comps: comps,
    swaps: swaps
  });
}

function bubbleSort(a) {
  const sorted = [];
  for (let i = 0; i < a.length - 1; i++) {
    for (let j = 0; j < a.length - 1 - i; j++) {
      comps++;
      addStep(a, [j, j + 1], sorted, `Compare ${a[j]} and ${a[j + 1]}`);
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        addStep(a, [j, j + 1], sorted, `${a[j + 1]} > ${a[j]}, swap them`);
      }
    }
    sorted.push(a.length - 1 - i);
  }
}

function selectionSort(a) {
  const sorted = [];
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) {
      comps++;
      addStep(a, [min, j], sorted, `Compare ${a[j]} with current minimum ${a[min]}`);
      if (a[j] < a[min]) {
        min = j;
      }
    }
    if (min !== i) {
      [a[i], a[min]] = [a[min], a[i]];
      swaps++;
      addStep(a, [i, min], sorted, `Put minimum ${a[i]} at position ${i + 1}`);
    }
    sorted.push(i);
  }
}

function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    let j = i;
    while (j > 0) {
      comps++;
      addStep(a, [j - 1, j], [], `Compare ${a[j - 1]} and ${a[j]}`);
      if (a[j - 1] > a[j]) {
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        swaps++;
        addStep(a, [j - 1, j], [], `Move ${a[j - 1]} to the left`);
        j--;
      } else {
        break;
      }
    }
  }
}

function linearSearch(a, target) {
  for (let i = 0; i < a.length; i++) {
    comps++;
    addStep(a, [i], [], `Is ${a[i]} equal to ${target}?`);
    if (a[i] === target) {
      addStep(a, [], [], `Found ${target} at position ${i + 1}`, i);
      return;
    }
  }
  addStep(a, [], [], `${target} is not in the array`);
}

function binarySearch(a, target) {
  a.sort((x, y) => x - y);
  addStep(a, [], [], "Binary search needs a sorted array, so the array is sorted first");
  let low = 0;
  let high = a.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comps++;
    addStep(a, [mid], [], `Middle element is ${a[mid]}`, -1, [low, high]);
    if (a[mid] === target) {
      addStep(a, [], [], `Found ${target} at position ${mid + 1}`, mid, [low, high]);
      return;
    } else if (a[mid] < target) {
      addStep(a, [mid], [], `${a[mid]} < ${target}, search the right half`, -1, [low, high]);
      low = mid + 1;
    } else {
      addStep(a, [mid], [], `${a[mid]} > ${target}, search the left half`, -1, [low, high]);
      high = mid - 1;
    }
  }
  addStep(a, [], [], `${target} is not in the array`);
}

function prepare() {
  stop();
  steps = [];
  current = 0;
  comps = 0;
  swaps = 0;

  const algo = algoSelect.value;
  const a = array.slice();
  const isSearch = algo === "linear" || algo === "binary";
  targetBox.style.display = isSearch ? "flex" : "none";

  if (isSearch && targetInput.value === "") {
    targetInput.value = array[Math.floor(Math.random() * array.length)];
  }
  const target = Number(targetInput.value);

  addStep(a, [], [], "Press Play or Next step");

  if (algo === "bubble") bubbleSort(a);
  if (algo === "selection") selectionSort(a);
  if (algo === "insertion") insertionSort(a);
  if (algo === "linear") linearSearch(a, target);
  if (algo === "binary") binarySearch(a, target);

  if (!isSearch) {
    const all = a.map((v, i) => i);
    addStep(a, [], all, `Sorted! ${comps} comparisons and ${swaps} swaps`);
  }

  document.getElementById("complexity").textContent = complexity[algo];
  show();
}

function show() {
  const step = steps[current];
  barsBox.innerHTML = "";

  step.arr.forEach((value, i) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = value + "%";
    bar.textContent = value;

    if (step.sorted.includes(i)) bar.classList.add("sorted");
    if (step.active.includes(i)) bar.classList.add("active");
    if (step.found === i) bar.classList.add("found");
    if (step.range && (i < step.range[0] || i > step.range[1])) bar.classList.add("out");

    barsBox.appendChild(bar);
  });

  document.getElementById("info").textContent = step.text;
  document.getElementById("comps").textContent = step.comps;
  document.getElementById("swaps").textContent = step.swaps;
  document.getElementById("stepNum").textContent = `${current + 1} / ${steps.length}`;
}

function nextStep() {
  if (current < steps.length - 1) {
    current++;
    show();
  } else {
    stop();
  }
}

function play() {
  if (timer) {
    stop();
    return;
  }
  if (current === steps.length - 1) {
    current = 0;
  }
  playBtn.textContent = "Pause";
  timer = setInterval(nextStep, 1100 - speedInput.value);
}

function stop() {
  clearInterval(timer);
  timer = null;
  playBtn.textContent = "Play";
}

function newArray() {
  array = randomArray(Number(sizeInput.value));
  targetInput.value = "";
  prepare();
}

document.getElementById("newBtn").addEventListener("click", newArray);
document.getElementById("stepBtn").addEventListener("click", () => {
  stop();
  nextStep();
});
playBtn.addEventListener("click", play);
document.getElementById("resetBtn").addEventListener("click", () => {
  stop();
  current = 0;
  show();
});
algoSelect.addEventListener("change", prepare);
sizeInput.addEventListener("input", newArray);
targetInput.addEventListener("change", prepare);
speedInput.addEventListener("input", () => {
  if (timer) {
    stop();
    play();
  }
});

newArray();
