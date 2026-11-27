
const $ = (id) => document.getElementById(id);

const todayKey = new Date().toISOString().slice(0, 10);

const load = (key, fallback = []) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

const save = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};

let todayGoals = load("sf_today_goals");
let weeklyGoals = load("sf_weekly_goals");
let studyLogs = load("sf_study_logs");
let gateTopics = load("sf_gate_topics");
let assignments = load("sf_assignments");
let studyResources = load("sf_study_resources");

$("todayDate").textContent = new Date().toLocaleDateString(
    undefined,
    { weekday: "long", day: "numeric", month: "long", year: "numeric" }
);

$("studyDate").value = todayKey;

// ADD AND DISPLAY GOALS

function addGoal(formId, inputId, array, key, listId, emptyId) {

    $(formId).addEventListener("submit", (e) => {

        e.preventDefault();

        const value = $(inputId).value.trim();

        if (!value) return;

        array.push({
            id: crypto.randomUUID(),
            name: value,
            done: false
        });

        save(key, array);

        $(inputId).value = "";

        renderList(array, key, listId, emptyId);

        updateProgress();
    });
}

function renderList(array, key, listId, emptyId) {

    const list = $(listId);

    list.innerHTML = "";

    $(emptyId).hidden = array.length > 0;

    array.forEach(item => {

        const li = document.createElement("li");

        if (item.done) {
            li.classList.add("done");
        }

        const check = document.createElement("input");

        check.type = "checkbox";
        check.checked = item.done;

        check.addEventListener("change", () => {

            item.done = check.checked;

            save(key, array);

            renderList(array, key, listId, emptyId);

            updateProgress();
        });

        const name = document.createElement("span");

        name.className = "item-name";
        name.textContent = item.name;

        const del = document.createElement("button");

        del.className = "icon-btn";
        del.textContent = "×";

        del.onclick = () => {

            const index = array.findIndex(x => x.id === item.id);

            if (index >= 0) {
                array.splice(index, 1);
            }

            save(key, array);

            renderList(array, key, listId, emptyId);

            updateProgress();
        };

        li.append(check, name, del);

        list.append(li);
    });
}

addGoal("todayForm", "todayInput", todayGoals,
    "sf_today_goals", "todayList", "todayEmpty");

addGoal("weeklyForm", "weeklyInput", weeklyGoals,
    "sf_weekly_goals", "weeklyList", "weeklyEmpty");

// STUDY HOURS

$("studyForm").addEventListener("submit", e => {

    e.preventDefault();

    const hours = Number($("studyHoursInput").value);
    const date = $("studyDate").value;
    const subject = $("studySubject").value.trim();

    if (!subject || !date || hours <= 0 || hours > 24) return;

    studyLogs.unshift({
        id: crypto.randomUUID(),
        subject,
        hours,
        date
    });

    save("sf_study_logs", studyLogs);

    $("studyForm").reset();

    $("studyDate").value = todayKey;

    renderStudy();

    updateProgress();
});

function renderStudy() {

    const list = $("studyList");

    list.innerHTML = "";

    $("studyEmpty").hidden = studyLogs.length > 0;

    studyLogs.slice(0, 5).forEach(log => {

        const li = document.createElement("li");

        const name = document.createElement("span");

        name.className = "item-name";

        name.textContent =
            `${log.subject} · ${new Date(log.date + "T00:00:00").toLocaleDateString()}`;

        const hours = document.createElement("strong");

        hours.textContent = `${log.hours}h`;

        const del = document.createElement("button");

        del.className = "icon-btn";
        del.textContent = "×";

        del.onclick = () => {

            studyLogs = studyLogs.filter(x => x.id !== log.id);

            save("sf_study_logs", studyLogs);

            renderStudy();

            updateProgress();
        };

        li.append(name, hours, del);

        list.append(li);
    });

    const weekStart = new Date();

    weekStart.setDate(
        weekStart.getDate() - ((weekStart.getDay() + 6) % 7)
    );

    weekStart.setHours(0, 0, 0, 0);

    const weekHours = studyLogs
        .filter(x => new Date(x.date + "T00:00:00") >= weekStart)
        .reduce((sum, x) => sum + x.hours, 0);

    $("weekStudyHours").textContent =
        weekHours.toFixed(1) + "h studied this week";
}

// GATE TRACKER

$("gateForm").addEventListener("submit", e => {

    e.preventDefault();

    const name = $("gateInput").value.trim();

    if (!name) return;

    gateTopics.push({
        id: crypto.randomUUID(),
        name,
        done: false
    });

    save("sf_gate_topics", gateTopics);

    $("gateInput").value = "";

    renderList(gateTopics, "sf_gate_topics",
        "gateList", "gateEmpty");

    updateProgress();
});

// ASSIGNMENT TRACKER

$("assignmentForm").addEventListener("submit", e => {

    e.preventDefault();

    const name = $("assignmentName").value.trim();
    const course = $("assignmentCourse").value.trim();
    const due = $("assignmentDue").value;

    if (!name || !due) return;

    assignments.push({
        id: crypto.randomUUID(),
        name,
        course,
        due,
        done: false
    });

    save("sf_assignments", assignments);

    $("assignmentForm").reset();

    renderAssignments();

    updateProgress();
});

function renderAssignments() {

    const rows = $("assignmentRows");

    rows.innerHTML = "";

    $("assignmentEmpty").hidden = assignments.length > 0;

    [...assignments]
        .sort((a, b) => a.due.localeCompare(b.due))
        .forEach(a => {

            const tr = document.createElement("tr");

            const date = new Date(a.due + "T00:00:00");

            const today = new Date();

            today.setHours(0, 0, 0, 0);

            const status = a.done
                ? "Completed"
                : date < today
                    ? "Overdue"
                    : Math.ceil((date - today) / 86400000) === 0
                        ? "Due today"
                        : "Upcoming";

            [a.name, a.course || "—", date.toLocaleDateString(), status]
                .forEach((value, i) => {

                    const td = document.createElement("td");

                    td.textContent = value;

                    if (i === 3) {

                        const badge = document.createElement("span");

                        badge.className = "status";

                        if (a.done) badge.classList.add("done");

                        if (status === "Overdue") badge.classList.add("overdue");

                        badge.textContent = value;

                        td.textContent = "";

                        td.append(badge);
                    }

                    tr.append(td);
                });

            const action = document.createElement("td");

            const toggle = document.createElement("button");

            toggle.className = "complete-btn";

            toggle.textContent = a.done ? "Reopen" : "Mark done";

            toggle.onclick = () => {

                a.done = !a.done;

                save("sf_assignments", assignments);

                renderAssignments();

                updateProgress();
            };

            const del = document.createElement("button");

            del.className = "icon-btn";

            del.textContent = "×";

            del.onclick = () => {

                assignments = assignments.filter(x => x.id !== a.id);

                save("sf_assignments", assignments);

                renderAssignments();

                updateProgress();
            };

            action.append(toggle, del);

            tr.append(action);

            rows.append(tr);
        });
}

// PROGRESS CALCULATION

function setBar(id, done, total) {

    $(id).style.width =
        (total ? Math.round(done / total * 100) : 0) + "%";
}

function updateProgress() {

    const doneToday = todayGoals.filter(x => x.done).length;

    const doneWeek = weeklyGoals.filter(x => x.done).length;

    const doneGate = gateTopics.filter(x => x.done).length;

    const taskDone =
        doneToday +
        doneWeek +
        doneGate +
        assignments.filter(x => x.done).length;

    const taskTotal =
        todayGoals.length +
        weeklyGoals.length +
        gateTopics.length +
        assignments.length;

    const percent = taskTotal
        ? Math.round(taskDone / taskTotal * 100)
        : 0;

    $("completedCount").textContent = taskDone;

    $("taskTotalLabel").textContent = `of ${taskTotal} tracked items`;

    $("overallPercent").textContent = percent + "%";

    $("ringPercent").textContent = percent + "%";

    $("progressRing").style.setProperty("--progress", percent);

    $("todayProgressLabel").textContent =
        `${doneToday} / ${todayGoals.length}`;

    setBar("todayProgressBar", doneToday, todayGoals.length);

    $("weeklyProgressLabel").textContent =
        `${doneWeek} / ${weeklyGoals.length}`;

    setBar("weeklyProgressBar", doneWeek, weeklyGoals.length);

    $("gateProgressLabel").textContent =
        `${doneGate} / ${gateTopics.length}`;

    setBar("gateProgressBar", doneGate, gateTopics.length);

    $("gateCount").textContent = doneGate;

    $("gateTotalLabel").textContent = `of ${gateTopics.length} topics`;

    const todayHours = studyLogs
        .filter(x => x.date === todayKey)
        .reduce((sum, x) => sum + x.hours, 0);

    $("todayHours").textContent = todayHours.toFixed(1) + "h";

    const now = new Date();

    now.setHours(0, 0, 0, 0);

    const nextWeek = new Date(now);

    nextWeek.setDate(now.getDate() + 7);

    const upcoming = assignments.filter(a =>
        !a.done &&
        new Date(a.due + "T00:00:00") >= now &&
        new Date(a.due + "T00:00:00") <= nextWeek
    ).length;

    $("upcomingCount").textContent = upcoming;
}

// STUDY RESOURCES PORTAL

const RESOURCE_KEY = "sf_study_resources";

$("resourceForm").addEventListener("submit", event => {

    event.preventDefault();

    const title = $("resourceTitle").value.trim();

    const rawUrl = $("resourceUrl").value.trim();

    const category = $("resourceCategory").value;

    let url;

    try {
        url = new URL(rawUrl);
    } catch {
        alert("Please enter a valid URL.");
        return;
    }

    if (!["http:", "https:"].includes(url.protocol)) {
        alert("Only HTTP and HTTPS links are allowed.");
        return;
    }

    studyResources.unshift({
        id: crypto.randomUUID(),
        title,
        url: url.href,
        category
    });

    save(RESOURCE_KEY, studyResources);

    $("resourceForm").reset();

    renderResources();
});

function renderResources() {

    const list = $("resourceList");

    const empty = $("resourceEmpty");

    list.innerHTML = "";

    empty.hidden = studyResources.length > 0;

    studyResources.forEach(resource => {

        const card = document.createElement("article");

        card.className = "resource-card";

        const info = document.createElement("div");

        info.className = "resource-info";

        const title = document.createElement("strong");

        title.textContent = resource.title;

        const link = document.createElement("a");

        link.href = resource.url;

        link.target = "_blank";

        link.rel = "noopener noreferrer";

        link.textContent = resource.url;

        const tag = document.createElement("span");

        tag.className = "resource-tag";

        tag.textContent = resource.category;

        info.append(title, link, tag);

        const del = document.createElement("button");

        del.className = "icon-btn";

        del.textContent = "×";

        del.onclick = () => {

            studyResources = studyResources.filter(
                item => item.id !== resource.id
            );

            save(RESOURCE_KEY, studyResources);

            renderResources();
        };

        card.append(info, del);

        list.append(card);
    });
}

// INITIAL DISPLAY

renderList(todayGoals, "sf_today_goals", "todayList", "todayEmpty");

renderList(weeklyGoals, "sf_weekly_goals", "weeklyList", "weeklyEmpty");

renderList(gateTopics, "sf_gate_topics", "gateList", "gateEmpty");

renderStudy();

renderAssignments();

renderResources();

updateProgress();

// LOGIN CHECK AND LOGOUT

if (!localStorage.getItem("studyflow_demo_session")) {
    location.replace("login.html");
}

$("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("studyflow_demo_session");

    location.replace("login.html");
});
