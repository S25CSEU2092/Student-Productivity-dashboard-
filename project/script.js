
// =====================================
// STUDENT PRODUCTIVITY DASHBOARD
// =====================================


// DOM Helper

const $ = (id) => document.getElementById(id);


// Current Date

const todayKey = new Date().toISOString().slice(0, 10);


// Local Storage Functions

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


// Application Data

let todayGoals = load("sf_today_goals");

let weeklyGoals = load("sf_weekly_goals");

let studyLogs = load("sf_study_logs");

let gateTopics = load("sf_gate_topics");

let assignments = load("sf_assignments");


// Display Current Date

$("todayDate").textContent = new Date().toLocaleDateString(
    undefined,
    {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }
);

$("studyDate").value = todayKey;


// =====================================
// TODAY'S AND WEEKLY GOALS
// =====================================


// Add Goal Function

function addGoal(
    formId,
    inputId,
    array,
    key,
    listId,
    emptyId
) {

    $(formId).addEventListener("submit", e => {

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


// Display Goals

function renderList(array, key, listId, emptyId) {

    const list = $(listId);

    list.innerHTML = "";

    $(emptyId).hidden = array.length > 0;

    array.forEach(item => {

        const li = document.createElement("li");

        if (item.done) {
            li.classList.add("done");
        }


        // Checkbox

        const check = document.createElement("input");

        check.type = "checkbox";

        check.checked = item.done;

        check.setAttribute(
            "aria-label",
            "Mark " + item.name + " complete"
        );


        check.addEventListener("change", () => {

            item.done = check.checked;

            save(key, array);

            renderList(array, key, listId, emptyId);

            updateProgress();

        });


        // Goal Name

        const name = document.createElement("span");

        name.className = "item-name";

        name.textContent = item.name;


        // Delete Button

        const del = document.createElement("button");

        del.className = "icon-btn";

        del.textContent = "×";

        del.title = "Delete";


        del.addEventListener("click", () => {

            const i = array.findIndex(
                x => x.id === item.id
            );

            if (i >= 0) {
                array.splice(i, 1);
            }

            save(key, array);

            renderList(array, key, listId, emptyId);

            updateProgress();

        });


        li.append(check, name, del);

        list.append(li);

    });

}


// Initialize Goal Forms

addGoal(
    "todayForm",
    "todayInput",
    todayGoals,
    "sf_today_goals",
    "todayList",
    "todayEmpty"
);


addGoal(
    "weeklyForm",
    "weeklyInput",
    weeklyGoals,
    "sf_weekly_goals",
    "weeklyList",
    "weeklyEmpty"
);


// =====================================
// DAILY STUDY HOURS
// =====================================


$("studyForm").addEventListener("submit", e => {

    e.preventDefault();

    const hours = Number($("studyHoursInput").value);

    const date = $("studyDate").value;

    const subject = $("studySubject").value.trim();


    if (
        !subject ||
        !date ||
        !Number.isFinite(hours) ||
        hours <= 0 ||
        hours > 24
    ) {
        return;
    }


    studyLogs.unshift({

        id: crypto.randomUUID(),

        subject: subject,

        hours: hours,

        date: date

    });


    save("sf_study_logs", studyLogs);

    $("studyForm").reset();

    $("studyDate").value = todayKey;

    renderStudy();

    updateProgress();

});


// Display Study Logs

function renderStudy() {

    const list = $("studyList");

    list.innerHTML = "";

    $("studyEmpty").hidden = studyLogs.length > 0;


    studyLogs.slice(0, 5).forEach(log => {

        const li = document.createElement("li");


        const name = document.createElement("span");

        name.className = "item-name";

        name.textContent =
            `${log.subject} · ${
                new Date(log.date + "T00:00:00").toLocaleDateString()
            }`;


        const hours = document.createElement("strong");

        hours.textContent = `${log.hours}h`;


        const del = document.createElement("button");

        del.className = "icon-btn";

        del.textContent = "×";

        del.title = "Delete";


        del.onclick = () => {

            studyLogs = studyLogs.filter(
                x => x.id !== log.id
            );

            save("sf_study_logs", studyLogs);

            renderStudy();

            updateProgress();

        };


        li.append(name, hours, del);

        list.append(li);

    });


    // Calculate Weekly Study Hours

    const weekStart = new Date();

    weekStart.setDate(
        weekStart.getDate() -
        ((weekStart.getDay() + 6) % 7)
    );

    weekStart.setHours(0, 0, 0, 0);


    const weekHours = studyLogs
        .filter(x =>
            new Date(x.date + "T00:00:00") >= weekStart
        )
        .reduce((sum, x) => sum + x.hours, 0);


    $("weekStudyHours").textContent =
        weekHours.toFixed(1) + "h";

}


// =====================================
// GATE PREPARATION TRACKER
// =====================================


$("gateForm").addEventListener("submit", e => {

    e.preventDefault();

    const name = $("gateInput").value.trim();

    if (!name) return;


    gateTopics.push({

        id: crypto.randomUUID(),

        name: name,

        done: false

    });


    save("sf_gate_topics", gateTopics);

    $("gateInput").value = "";


    renderList(
        gateTopics,
        "sf_gate_topics",
        "gateList",
        "gateEmpty"
    );


    updateProgress();

});


// =====================================
// ASSIGNMENT DEADLINE TRACKER
// =====================================


$("assignmentForm").addEventListener("submit", e => {

    e.preventDefault();


    const name = $("assignmentName").value.trim();

    const course = $("assignmentCourse").value.trim();

    const due = $("assignmentDue").value;


    if (!name || !due) return;


    assignments.push({

        id: crypto.randomUUID(),

        name: name,

        course: course,

        due: due,

        done: false

    });


    save("sf_assignments", assignments);

    $("assignmentForm").reset();

    renderAssignments();

    updateProgress();

});


// Display Assignments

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


            let status;

            if (a.done) {

                status = "Completed";

            } else if (date < today) {

                status = "Overdue";

            } else if (
                Math.ceil((date - today) / 86400000) === 0
            ) {

                status = "Due today";

            } else {

                status = "Upcoming";

            }


            const cells = [

                a.name,

                a.course || "—",

                date.toLocaleDateString(),

                status

            ];


            cells.forEach((value, i) => {

                const td = document.createElement("td");

                td.textContent = value;


                if (i === 3) {

                    const badge = document.createElement("span");

                    badge.className =
                        "status " +
                        (
                            a.done
                                ? "done"
                                : status === "Overdue"
                                    ? "overdue"
                                    : ""
                        );

                    badge.textContent = value;

                    td.textContent = "";

                    td.append(badge);

                }


                tr.append(td);

            });


            // Action Buttons

            const action = document.createElement("td");


            const toggle = document.createElement("button");

            toggle.className = "complete-btn";

            toggle.textContent = a.done
                ? "Reopen"
                : "Mark done";


            toggle.onclick = () => {

                a.done = !a.done;

                save("sf_assignments", assignments);

                renderAssignments();

                updateProgress();

            };


            const del = document.createElement("button");

            del.className = "icon-btn";

            del.textContent = "×";

            del.title = "Delete";


            del.onclick = () => {

                assignments = assignments.filter(
                    x => x.id !== a.id
                );

                save("sf_assignments", assignments);

                renderAssignments();

                updateProgress();

            };


            action.append(toggle, del);

            tr.append(action);

            rows.append(tr);

        });

}


// =====================================
// PROGRESS TRACKING SYSTEM
// =====================================


// Progress Bar Function

function setBar(id, done, total) {

    $(id).style.width =
        (total ? Math.round(done / total * 100) : 0) + "%";

}


// Update All Dashboard Statistics

function updateProgress() {


    // Completed Goals

    const doneToday = todayGoals.filter(
        x => x.done
    ).length;


    const doneWeek = weeklyGoals.filter(
        x => x.done
    ).length;


    const doneGate = gateTopics.filter(
        x => x.done
    ).length;


    // Total Completed Items

    const taskDone =
        doneToday +
        doneWeek +
        doneGate +
        assignments.filter(x => x.done).length;


    // Total Items

    const taskTotal =
        todayGoals.length +
        weeklyGoals.length +
        gateTopics.length +
        assignments.length;


    // Overall Percentage

    const percent = taskTotal
        ? Math.round((taskDone / taskTotal) * 100)
        : 0;


    // Dashboard Statistics

    $("completedCount").textContent = taskDone;

    $("taskTotalLabel").textContent =
        `of ${taskTotal} tracked items`;


    $("overallPercent").textContent =
        percent + "%";


    $("ringPercent").textContent =
        percent + "%";


    $("progressRing").style.setProperty(
        "--progress",
        percent
    );


    // Today's Progress

    $("todayProgressLabel").textContent =
        `${doneToday} / ${todayGoals.length}`;


    setBar(
        "todayProgressBar",
        doneToday,
        todayGoals.length
    );


    // Weekly Progress

    $("weeklyProgressLabel").textContent =
        `${doneWeek} / ${weeklyGoals.length}`;


    setBar(
        "weeklyProgressBar",
        doneWeek,
        weeklyGoals.length
    );


    // GATE Progress

    $("gateProgressLabel").textContent =
        `${doneGate} / ${gateTopics.length}`;


    setBar(
        "gateProgressBar",
        doneGate,
        gateTopics.length
    );


    $("gateCount").textContent = doneGate;

    $("gateTotalLabel").textContent =
        `of ${gateTopics.length} topics`;


    // Today's Study Hours

    const todayHours = studyLogs

        .filter(x => x.date === todayKey)

        .reduce((sum, x) => sum + x.hours, 0);


    $("todayHours").textContent =
        todayHours.toFixed(1) + "h";


    // Upcoming Assignments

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


    // Progress Message

    $("progressMessage").textContent =
        percent === 100 && taskTotal
            ? "Excellent work!"
            : "Keep building consistency";

}


// =====================================
// INITIALIZE DASHBOARD
// =====================================


renderList(
    todayGoals,
    "sf_today_goals",
    "todayList",
    "todayEmpty"
);


renderList(
    weeklyGoals,
    "sf_weekly_goals",
    "weeklyList",
    "weeklyEmpty"
);


renderList(
    gateTopics,
    "sf_gate_topics",
    "gateList",
    "gateEmpty"
);


renderStudy();

renderAssignments();

updateProgress();
