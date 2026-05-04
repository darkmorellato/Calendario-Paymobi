const grid = document.getElementById('calendarGrid');
const monthLabel = document.getElementById('currentMonthLabel');
const purchaseInput = document.getElementById('purchaseDate');
const paymentInput = document.getElementById('paymentDate');
const boxPurchase = document.getElementById('boxPurchase');
const boxPayment = document.getElementById('boxPayment');

let currentDate = new Date();

function init() {
    renderCalendar();
}

// Formatação Data BR
function formatDateBR(date) {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
}

// Parser Data BR
function parseDateBR(dateStr) {
    if (!dateStr) return null;
    const [d, m, y] = dateStr.split('/');
    return new Date(y, m - 1, d);
}

function triggerUpdateAnimation() {
    // Remove classes to reset animation
    boxPurchase.classList.remove('result-update');
    boxPayment.classList.remove('result-update');
    
    // Trigger reflow
    void boxPurchase.offsetWidth; 
    
    // Add classes back
    boxPurchase.classList.add('result-update');
    boxPayment.classList.add('result-update');
}

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    monthLabel.textContent = `${monthNames[month]} ${year}`;

    // Fade out grid slightly before rendering new month
    grid.style.opacity = '0';
    
    setTimeout(() => {
        grid.innerHTML = '';
        
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        // Dias vazios
        for (let i = 0; i < firstDay; i++) {
            const empty = document.createElement('div');
            empty.className = 'calendar-day empty';
            grid.appendChild(empty);
        }

        // Dias do mês
        for (let i = 1; i <= daysInMonth; i++) {
            const day = document.createElement('div');
            day.textContent = i;
            day.className = 'calendar-day rounded-xl flex items-center justify-center font-semibold text-gray-500';
            
            // Verifica seleção
            if (purchaseInput.value) {
                const selDate = parseDateBR(purchaseInput.value);
                if (selDate && selDate.getDate() === i && selDate.getMonth() === month && selDate.getFullYear() === year) {
                    day.classList.add('selected');
                }
            }

            day.onclick = () => selectDate(i);
            grid.appendChild(day);
        }
        
        grid.style.opacity = '1';
        grid.style.transition = 'opacity 0.3s ease';
    }, 150);
}

function selectDate(day) {
    const selected = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    purchaseInput.value = formatDateBR(selected);
    calculatePayment(selected);
    renderCalendar(); 
    triggerUpdateAnimation();
}

function calculatePayment(purchaseDateObj) {
    if (!purchaseDateObj) return;

    const day = purchaseDateObj.getDate();
    const month = purchaseDateObj.getMonth();
    const year = purchaseDateObj.getFullYear();

    let payDay, payMonth, payYear;

    // Regra de Negócio Atualizada:
    // Dias 1-10   -> Dia 30 (mesmo mês)
    // Dias 11-20  -> Dia 10 (mês seguinte)
    // Dias 21-31  -> Dia 20 (mês seguinte)
    
    if (day >= 1 && day <= 10) {
        // Verifica se o mês tem 30 dias
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        if (daysInMonth >= 30) {
            payDay = 30;
            payMonth = month;
            payYear = year;
        } else {
            // Mês não tem 30 dias, deixa em branco
            paymentInput.value = '';
            return;
        }
    } else if (day >= 11 && day <= 20) {
        payDay = 10;
        payMonth = month + 1; // Próximo mês    
        payYear = year;
    } else if (day >= 21 && day <= 31) {
        payDay = 20;
        payMonth = month + 1; // Próximo mês
        payYear = year;
    }

    // Ajuste Ano Novo
    if (payMonth > 11) {
        payMonth = 0;
        payYear++;
    }

    const payment = new Date(payYear, payMonth, payDay);
    paymentInput.value = formatDateBR(payment);
}

function changeMonth(dir) {
    currentDate.setMonth(currentDate.getMonth() + dir);
    renderCalendar();
}

init();
