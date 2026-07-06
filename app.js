let data = JSON.parse(localStorage.getItem("planner")) || {};
let currentDrag = null;

// INIT WEEKS
const weekSelect = document.getElementById("weekSelect");
for (let i = 1; i <= 10; i++) {
  weekSelect.innerHTML += `<option>Week ${i}</option>`;
}

weekSelect.addEventListener("change", render);

function addTask() {
  const week = weekSelect.value;
  const task = document.getElementById("taskInput").value;
  const date = document.getElementById("dateInput").value;

  if (!task) return;

  if (!data[week]) data[week] = [];

  data[week].push({
    text: task,
    date,
    done: false
  });

  save();
  render();
}

function toggleTask(week, i) {
  data[week][i].done = !data[week][i].done;
  save();
  render();
}

// FILTER STATUS
function getStatus(task) {
  if (task.done) return "done";
  if (task.date && new Date(task.date) < new Date()) return "overdue";
  return "pending";
}

function render() {
  const week = weekSelect.value;
  const list = document.getElementById("taskList");
  const search = document.getElementById("searchInput").value.toLowerCase();
  const filter = document.getElementById("filterSelect").value;

  list.innerHTML = "";

  if (!data[week]) data[week] = [];

  let tasks = data[week].filter(t => t.text.toLowerCase().includes(search));

  tasks.forEach((t, i) => {
    const status = getStatus(t);

    if (filter !== "all" && filter !== status) return;

    const div = document.createElement("div");
    div.className = "task";
    div.draggable = true;

    div.ondragstart = () => currentDrag = i;
    div.ondragover = e => e.preventDefault();
    div.ondrop = () => {
      let temp = data[week][currentDrag];
      data[week][currentDrag] = data[week][i];
      data[week][i] = temp;
      save();
      render();
    };

    div.innerHTML = `
      <div>
        <strong class="${t.done ? "done" : ""}">${t.text}</strong><br/>
        <small>${t.date || "No date"}</small>
        <span class="status ${status}">${status}</span>
      </div>

      <button onclick="toggleTask('${week}', ${i})">
        ${t.done ? "Undo" : "Done"}
      </button>
    `;

    list.appendChild(div);
  });

  updateProgress(week);
}

function updateProgress(week) {
  const tasks = data[week] || [];
  const done = tasks.filter(t => t.done).length;
  const percent = tasks.length ? (done / tasks.length) * 100 : 0;

  document.getElementById("progressBar").style.width = percent + "%";
}

function save() {
  localStorage.setItem("planner", JSON.stringify(data));
}

// DARK MODE
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

// EXPORT / IMPORT
function exportData() {
  const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "planner-backup.json";
  a.click();
}

document.getElementById("importFile").addEventListener("change", e => {
  const file = e.target.files[0];
  const reader = new FileReader();

  reader.onload = function () {
    data = JSON.parse(reader.result);
    save();
    render();
  };

  reader.readAsText(file);
});

render();