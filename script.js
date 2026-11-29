const edit = document.getElementById("edit");
const table = document.getElementById("table");
const CODE = "12251997"
let editing = false;
edit.addEventListener("click", function () {
const usecode = prompt("Введите пароль:");
if (usecode === null) return;
if (usecode === CODE) {
    enableEditing();
}
else {
    alert('Неправильный пароль (подсказка: пароль "хохохо я дурень"')
}});
function enableEditing() {
    editing = true;
    const spamton = table.querySelectorAll('tbody td');
    spamton.forEach(kris => {
        kris.contentEditable = "true";
        kris.style.background = "#ffee00";
    });
    edit.textContent = "Вы в режиме редактирования";
}
const exit = document.getElementById("exit")
exit.addEventListener("click", function () {
    disableEditing();
});
function disableEditing() {
    editing = false;
    const spamton = table.querySelectorAll("tbody td");
    spamton.forEach(kris => {
        kris.contentEditable = "false";
        kris.style.background = "#ffffff";
    });
    edit.textContent = "Редактировать таблицу"
    saveTable();
    sortTable();
};
async function saveTable() {
    const rows = []; 
    document.querySelectorAll("#table tbody tr").forEach(tr => {
        const cells = [];
        tr.querySelectorAll("td").forEach(td => {
            cells.push(td.textContent); 
        });
        
        if (cells.length > 0) {
            rows.push(cells.join("|")); 
        }
    });
        
    try {
        const { doc, setDoc } = window.firebaseFns;
        await setDoc(doc(window.db, "tables", "main"), { rows: rows });
        alert("Данные сохранены в облако!");
    } catch (error) {
        console.error("ОШИБКА:", error);
        alert("Ошибка! Смотри консоль.");
    }
    sortTable();
};
window.addEventListener("DOMContentLoaded", async function () {
    const { doc, getDoc } = window.firebaseFns; 
    const tbody = document.querySelector("#table tbody"); 
    
    try {
        const snapshot = await getDoc(doc(window.db, "tables", "main"));
        
        if (!snapshot.exists() || !snapshot.data().rows) {
            return; 
        }
        
        const data = snapshot.data();
        tbody.innerHTML = ""; 
        
        data.rows.forEach(rowString => {
            // Если это старая версия (объект) — просто пропустим, чтобы не было ошибок
            if (typeof rowString !== "string") return; 

            // Разбиваем строку обратно на ячейки: "Анна|10" -> ["Анна", "10"]
            const rowValues = rowString.split("|");

            const tr = document.createElement("tr");
            rowValues.forEach(text => {
                const td = document.createElement("td");
                td.textContent = text;
                tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error("Ошибка загрузки:", error);
    }
    sortTable();
});
function sortTable() {
    const tbody = document.querySelector("#table tbody");
    const rows = Array.from(tbody.querySelectorAll("tr"));

    rows.sort((a,b) => {
        const volA = Number(a.children[1].textContent) || 0;
        const volB = Number(b.children[1].textContent) || 0;
        return volB - volA;
    });

    tbody.innerHTML = "";
    rows.forEach(row => tbody.appendChild(row));
};
