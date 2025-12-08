// thCalendar.js
// ✅ ปฏิทิน พ.ศ. สำหรับ input date (วว/ดด/พ.ศ.)
// © 2025 Ledphong | Thai Calendar Library
// [Update 2025-12-08]
(function(){

// -------------------------------------------------------
// Inject CSS (เพิ่มเข้ามาใหม่ตามที่ขอ)
// -------------------------------------------------------
(function addCalendarCSS(){
    const css = `
body {
  font-family: system-ui;
  background: #f7f8fa;
}

/* --- เพิ่ม container นี้ --- */
.calendar-wrapper {
  position: relative;
  display: inline-block;
}

/* Input field */
.date-input {
  width: 100%;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  font-size: 15px;
  box-sizing: border-box;
}

/* Calendar popup */
.calendar {
  position: absolute;
  top: calc(100% + 2px);
  left: 0;
  width: 320px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 10px;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0,0,0,0.08);
}

.hidden {
  display: none !important;
}

/* Header */
.cal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.cal-nav {
  display: flex;
  gap: 6px;
  align-items: center;
}

.btn {
  padding: 6px 8px;
  border-radius: 6px;
  cursor: pointer;
  background: #f1f5f9;
  border: 0;
  font-size: 13px;
}

.month-year {
  font-weight: 600;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
}

.month-year:hover {
  background: #f1f5f9;
}

/* Month / Year Popup */
.picker-popup {
  position: absolute;
  top: 40px;
  left: 0;
  width: 100%;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.08);
  padding: 10px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  z-index: 2000;
}

.picker-item {
  padding: 6px;
  text-align: center;
  cursor: pointer;
  border-radius: 6px;
}

.picker-item:hover {
  background: #eef2ff;
}

/* Weekday header */
.weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 12px;
  color: #64748b;
}

/* Days grid */
.days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 6px;
  margin-top: 6px;
}

.day {
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
}

.day.other {
  color: #94a3b8;
  cursor: default;
}

.day.today {
  box-shadow: inset 0 0 0 2px #60a5fa;
}

.day.selected-purple {
  background: #6d28d9 !important;
  color: #fff;
  font-weight: 600;
  box-shadow: 0 0 0 2px #4c1d95 inset;
}

.day:hover {
  background: #eef2ff;
}

@media (max-width: 480px) {
  .calendar,
  .th-calendar-popup,
  .th-calendar-box {
    top: calc(100% + 18px) !important;
    transform: translateY(10px);
  }
}
`;

    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
})();
// -------------------------------------------------------
// END Inject CSS
// -------------------------------------------------------

// -------------------------------------------------------
// Tools (โค้ดเดิมทั้งหมดจากคุณ — ไม่แตะต้อง)
// -------------------------------------------------------
const pad = n => n < 10 ? "0"+n : ""+n;

/* AD → BE */
const toBE = y => y + 543;
/* BE → AD */
const toAD = y => y - 543;

/* Convert DD/MM/YYYY (BE) → Date */
function fromBE(s){
    const m = /^\s*(\d{2})\/(\d{2})\/(\d{4})\s*$/.exec(s);
    if(!m) return null;
    const d = +m[1], mo = +m[2]-1, yBE = +m[3];
    const yAD = toAD(yBE);

    const dt = new Date(yAD, mo, d);
    if(dt.getFullYear() !== yAD || dt.getMonth() !== mo || dt.getDate() !== d) return null;
    return dt;
}

function toBEString(d){
    return pad(d.getDate()) + "/" + pad(d.getMonth()+1) + "/" + toBE(d.getFullYear());
}

function maskInput(input){
    let v = input.value.replace(/[^0-9]/g, "");
    if(v.length > 8) v = v.slice(0, 8);
    if(v.length > 2) v = v.slice(0,2) + "/" + v.slice(2);
    if(v.length > 5) v = v.slice(0,5) + "/" + v.slice(5);
    input.value = v;
}
function validateInput(input){
    if(input.value.length !== 10) return false;
    return !!fromBE(input.value);
}


// -------------------------------------------------------
// MAIN FUNCTION (GLOBAL) — ทั้งหมดด้านล่างนี้คือโค้ดเดิม
// -------------------------------------------------------
window.thCalendar = function(inputId){
    const input = document.getElementById(inputId);
    if(!input) return;

    let rememberedYear = null;
    let rememberedMonth = null;

    // Create calendar box
    const cal = document.createElement("div");
    cal.className = "calendar hidden";
    input.parentElement.appendChild(cal);

    const header = document.createElement("div");
    header.className = "cal-header";

    const monthYear = document.createElement("div");
    monthYear.className = "month-year";

    const nav = document.createElement("div");
    nav.className = "cal-nav";

    function btn(label){
      const b = document.createElement("button");
      b.type="button"; b.className="btn"; b.textContent = label;
      return b;
    }

    const prevBtn = btn("◀");
    const nextBtn = btn("▶");
    const todayBtn = btn("วันนี้");

    nav.append(prevBtn, nextBtn, todayBtn);
    header.append(monthYear, nav);

    const weekdays = document.createElement("div");
    weekdays.className = "weekdays";
    ["อา.","จ.","อ.","พ.","พฤ.","ศ.","ส."].forEach(w=>{
        const d = document.createElement("div");
        d.textContent = w;
        weekdays.appendChild(d);
    });

    const days = document.createElement("div");
    days.className = "days";

    cal.append(header, weekdays, days);

    let selectedDate = fromBE(input.value) || null;
    let viewDate = selectedDate ? new Date(selectedDate) : new Date();

    let popup = null;

    function showPopup(type){
        if(popup) popup.remove();
        popup = document.createElement("div");
        popup.className = "picker-popup";

        if(type === "month"){
            const months = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
            months.forEach((m,i)=>{
                const item = document.createElement("div");
                item.className="picker-item";
                item.textContent = m;
                item.onclick = ()=>{
                    viewDate.setMonth(i);
                    rememberedMonth = i;
                    popup.remove(); popup=null; render();
                };
                popup.appendChild(item);
            });
        }

        if(type === "year"){

    			popup.style.maxHeight = "185px";
    			popup.style.overflowY = "auto";
    			popup.style.display = "grid";
    			popup.style.gridTemplateColumns = "repeat(3, 1fr)";
    			popup.style.gridGap = "8px";
    			popup.style.padding = "12px";
    
    			const currentBE = new Date().getFullYear() + 543;
    			const start = currentBE - 120;
    			const end   = currentBE + 20;
    
    			for(let y = start; y <= end; y++){
    				const item = document.createElement("div");
    				item.className = "picker-item";
    				item.textContent = y;
    
    				item.style.padding = "10px 6px";
    				item.style.border = "1px solid #e2e8f0";
    				item.style.borderRadius = "8px";
    				item.style.background = "#fff";
    				item.style.cursor = "pointer";
    				item.style.fontSize = "15px";
    				item.style.transition = "0.15s";
    
    				item.onmouseenter = ()=> item.style.background = "#eef2ff";
    				item.onmouseleave = ()=> item.style.background = "#fff";
    
    				item.onclick = ()=>{
    					rememberedYear = y - 543;
    					viewDate.setFullYear(rememberedYear);
    					popup.remove();
    					popup = null;
    					render();
    				};
    
    				popup.appendChild(item);
    			}
    		}
      
        cal.appendChild(popup);
    }

    function render(){
        const monthsTH = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน",
                          "กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];

        const yAD = viewDate.getFullYear();
        const yBE = toBE(yAD);

        monthYear.textContent = monthsTH[viewDate.getMonth()] + " " + yBE;

        days.innerHTML = "";

        const y = viewDate.getFullYear();
        const m = viewDate.getMonth();

        const first = new Date(y,m,1);
        const start = new Date(y,m,1 - first.getDay());

        for(let i=0; i<42; i++){
            const d = new Date(start);
            d.setDate(start.getDate()+i);

            const cell = document.createElement("div");
            cell.className = "day";
            cell.textContent = d.getDate();

            if(d.getMonth() !== m){
                cell.classList.add("other");
            } else {
                cell.onclick = ()=>{
                    selectedDate = d;
                    input.value = toBEString(d);

                    rememberedYear = d.getFullYear();
                    rememberedMonth = d.getMonth();

                    hide();
                    input.dispatchEvent(new Event("change"));
                };
            }

            const today = new Date();
            if(d.toDateString() === today.toDateString())
                cell.classList.add("today");

            if(selectedDate && d.toDateString() === selectedDate.toDateString())
                cell.classList.add("selected-purple");

            days.appendChild(cell);
        }
    }

    function show(){
        if(rememberedYear !== null) viewDate.setFullYear(rememberedYear);
        if(rememberedMonth !== null) viewDate.setMonth(rememberedMonth);

        cal.classList.remove("hidden");
        render();
    }

    function hide(){
        cal.classList.add("hidden");
        if(popup){ popup.remove(); popup=null; }
    }

    prevBtn.onclick = ()=>{
        viewDate = new Date(viewDate.getFullYear(),viewDate.getMonth()-1,1);
        rememberedYear = viewDate.getFullYear();
        rememberedMonth = viewDate.getMonth();
        render();
    };

    nextBtn.onclick = ()=>{
        viewDate = new Date(viewDate.getFullYear(),viewDate.getMonth()+1,1);
        rememberedYear = viewDate.getFullYear();
        rememberedMonth = viewDate.getMonth();
        render();
    };

    todayBtn.onclick = ()=>{
        const t = new Date();
        viewDate = new Date(t);

        rememberedYear = t.getFullYear();
        rememberedMonth = t.getMonth();

        input.value = toBEString(t);
        selectedDate = t;
        input.dispatchEvent(new Event("change"));
        render();
    };

    monthYear.onclick = ()=>{
        if(!popup) showPopup("month");
        else { popup.remove(); popup=null; showPopup("year"); }
    };

    function highlightFromInput(){
        const d = fromBE(input.value);
        if(!d) return;
        selectedDate = d;

        rememberedYear = d.getFullYear();
        rememberedMonth = d.getMonth();
        render();
    }

    input.addEventListener("input", ()=>{
        maskInput(input);
        if(validateInput(input)) highlightFromInput();
    });

    input.addEventListener("focus", ()=>{
        if(input.value.length===10 && !validateInput(input)){ hide(); return; }
        const d = validateInput(input) ? fromBE(input.value) : new Date();
        viewDate = new Date(d);
        show();
    });

    input.addEventListener("click", ()=>{
        if(input.value.length===10 && !validateInput(input)){ hide(); return; }
        show();
    });

    document.addEventListener("click", e=>{
        if(!cal.contains(e.target) && e.target!==input) hide();
    });

    render();
};

})();
