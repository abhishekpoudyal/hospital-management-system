frappe.pages['queue-display'].on_page_load = function(wrapper) {
    frappe.ui.make_app_page({
        parent: wrapper,
        title: 'Queue Display',
        single_column: true
    });
    
    $(wrapper).find('.layout-main-section').html(getHTML());
    $('.navbar, .page-head').hide();
    
    setTimeout(() => {
        updateDateTime();
        loadAllQueues();
        setInterval(loadAllQueues, 30000);
        setInterval(updateDateTime, 1000);
    }, 100);
}

function getHTML() {
    return `
        <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%) !important; 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            min-height: 100vh;
        }
        
        .qdb { 
            color: #fff; 
            padding: 25px; 
            max-width: 1800px; 
            margin: 0 auto; 
        }
        
        .qdb-header { 
            text-align: center; 
            margin-bottom: 35px; 
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(10px);
            padding: 35px;
            border-radius: 25px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        }
        
        .qdb-hospital-icon {
            font-size: 85px;
            margin-bottom: 15px;
            animation: pulse 3s ease-in-out infinite;
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.08); }
        }
        
        .qdb-header h1 { 
            font-size: 58px; 
            font-weight: 800;
            color: #ffffff;
            text-shadow: 3px 3px 10px rgba(0, 0, 0, 0.4);
            letter-spacing: 3px;
            margin: 15px 0;
        }
        
        .qdb-date { 
            font-size: 28px; 
            color: #ffffff; 
            font-weight: 600;
            margin-top: 18px;
            background: rgba(0, 0, 0, 0.2);
            padding: 12px 30px;
            border-radius: 50px;
            display: inline-block;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        }
        
        .qdb-doctors { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(750px, 1fr)); 
            gap: 35px;
            margin-bottom: 30px;
        }
        
        .qdb-doctor { 
            background: #f1f5f9;
            border-radius: 25px; 
            padding: 40px;
            box-shadow: 0 12px 45px rgba(0, 0, 0, 0.25);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .qdb-doctor:hover {
            transform: translateY(-8px);
            box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
        }
        
        .qdb-doctor-name { 
            font-size: 38px; 
            font-weight: 800;
            color: #1e3c72;
            margin-bottom: 28px; 
            padding-bottom: 22px; 
            border-bottom: 4px solid #e8eaf6;
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .qdb-calling { 
            background: linear-gradient(135deg, #1e3c72 0%, #2a5298 100%);
            padding: 35px; 
            border-radius: 18px; 
            margin-bottom: 28px;
            box-shadow: 0 8px 25px rgba(30, 60, 114, 0.4);
            border: 3px solid rgba(255, 255, 255, 0.2);
        }
        
        .qdb-calling-label { 
            font-size: 24px; 
            color: #ffffff;
            margin-bottom: 18px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 2px;
        }
        
        .qdb-calling-token { 
            font-size: 70px; 
            font-weight: 900;
            color: #fff;
            text-shadow: 4px 4px 8px rgba(0, 0, 0, 0.3);
            margin: 12px 0;
        }
        
        .qdb-calling-patient { 
            font-size: 36px; 
            color: #f0f0f0;
            margin-top: 12px;
            font-weight: 600;
        }
        
        .qdb-waiting-label { 
            font-size: 26px; 
            color: #1e3c72;
            margin: 28px 0 22px 0; 
            font-weight: 800;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        .qdb-waiting-item { 
            background: linear-gradient(135deg, #f3f4f6 0%, #e0e7ff 100%);
            padding: 22px 28px; 
            margin-bottom: 14px; 
            border-radius: 15px; 
            font-size: 28px; 
            display: flex; 
            justify-content: space-between;
            align-items: center;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            border-left: 6px solid #1e3c72;
            transition: all 0.3s ease;
        }
        
        .qdb-waiting-item:hover {
            transform: translateX(12px);
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
        }
        
        .qdb-waiting-token { 
            color: #1e3c72;
            font-weight: 900;
            font-size: 30px;
        }
        
        .qdb-waiting-patient { 
            color: #2c3e50;
            font-weight: 600;
        }
        
        .qdb-footer { 
            text-align: center; 
            margin-top: 40px; 
            padding: 22px;
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(10px);
            border-radius: 18px;
            color: #fff; 
            font-size: 22px;
            font-weight: 600;
        }
        
        .qdb-blink { 
            animation: blink 1.5s infinite; 
            color: #4ade80;
            font-size: 26px;
            margin-right: 10px;
        }
        
        @keyframes blink { 
            0%, 50%, 100% { opacity: 1; } 
            25%, 75% { opacity: 0.3; } 
        }
        
        .qdb-no-patient {
            background: linear-gradient(135deg, #cbd5e1 0%, #94a3b8 100%);
            padding: 35px;
            border-radius: 18px;
            text-align: center;
        }
        
        .qdb-no-patient .qdb-calling-label {
            color: #475569;
            font-size: 26px;
        }
        
        @media (max-width: 1600px) {
            .qdb-doctors { grid-template-columns: 1fr; }
        }
        
        @media (max-width: 768px) {
            .qdb-header h1 { font-size: 42px; }
            .qdb-hospital-icon { font-size: 65px; }
            .qdb-date { font-size: 20px; }
            .qdb-doctor-name { font-size: 30px; }
            .qdb-calling-token { font-size: 52px; }
            .qdb-calling-patient { font-size: 26px; }
            .qdb-waiting-item { font-size: 22px; }
        }
        </style>
        
        <div class="qdb">
            <div class="qdb-header">
                <div class="qdb-hospital-icon">🏥</div>
                <h1>OPD QUEUE DISPLAY</h1>
                <div class="qdb-date" id="qdb-date"></div>
            </div>
            <div id="qdb-doctors" class="qdb-doctors"></div>
            <div class="qdb-footer">
                <span class="qdb-blink">●</span> Auto-refreshing every 30 seconds
            </div>
        </div>
    `;
}

function updateDateTime() {
    const elem = document.getElementById('qdb-date');
    if (elem) {
        const now = new Date();
        elem.textContent = now.toLocaleString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric', 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
    }
}

function loadAllQueues() {
    frappe.call({
        method: 'hospital_management.hospital_management_system.api.opd_queue.get_available_doctors',
        callback: (r) => {
            if (r.message?.length) {
                loadQueuesForDoctors(r.message);
            } else {
                $('#qdb-doctors').html('<div style="text-align:center;padding:80px;color:#fff;font-size:32px;background:rgba(255,255,255,0.1);border-radius:20px;">No doctors available today</div>');
            }
        }
    });
}

function loadQueuesForDoctors(doctors) {
    $('#qdb-doctors').html('');
    doctors.forEach(doc => {
        frappe.call({
            method: 'hospital_management.hospital_management_system.api.opd_queue.get_doctor_queue',
            args: { doctor: doc.name },
            callback: (r) => { 
                if (r.message) displayDoctorQueue(doc, r.message); 
            }
        });
    });
}

function displayDoctorQueue(doctor, queue) {
    let html = `<div class="qdb-doctor">`;
    html += `<div class="qdb-doctor-name">👨‍⚕️ ${doctor.doctor_name}</div>`;
    
    if (queue.in_progress?.length) {
        const p = queue.in_progress[0];
        html += `
            <div class="qdb-calling">
                <div class="qdb-calling-label">🟢 NOW CALLING</div>
                <div class="qdb-calling-token">${p.token_number}</div>
                <div class="qdb-calling-patient">${p.patient_name}</div>
            </div>
        `;
    } else {
        html += `
            <div class="qdb-no-patient">
                <div class="qdb-calling-label">⏸️ No Patient Currently</div>
            </div>
        `;
    }
    
    if (queue.waiting?.length) {
        html += `<div class="qdb-waiting-label">⏳ WAITING (${queue.waiting.length})</div>`;
        queue.waiting.slice(0, 5).forEach(v => {
            html += `
                <div class="qdb-waiting-item">
                    <span class="qdb-waiting-token">${v.token_number}</span>
                    <span class="qdb-waiting-patient">${v.patient_name}</span>
                </div>
            `;
        });
    }
    
    html += '</div>';
    $('#qdb-doctors').append(html);
}