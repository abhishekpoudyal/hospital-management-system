frappe.pages['opd-desk'].on_page_load = function(wrapper) {
    new OPDDesk(wrapper);
}

class OPDDesk {
    constructor(wrapper) {
        this.wrapper = wrapper;
        this.page = frappe.ui.make_app_page({
            parent: wrapper,
            title: 'OPD Queue Management',
            single_column: true
        });
        
        this.make_page();
    }
    
    make_page() {
        // Render the HTML
        $(this.wrapper).find('.page-content').html(`
            <div class="queue-management">
                <div class="page-header">
                    <h3>Doctor Queue Management</h3>
                </div>
                
                <div class="filter-section">
                    <label>Select Doctor:</label>
                    <select id="doctor-select" class="form-control" style="width: 300px;">
                        <option value="">-- Select Doctor --</option>
                    </select>
                    <button class="btn btn-primary btn-sm" id="btn-refresh">🔄 Refresh</button>
                </div>
                
                <div id="queue-stats" class="stats-row"></div>
                <div id="queue-container"></div>
            </div>

            <style>
            .queue-management { padding: 20px; }
            .filter-section { margin: 20px 0; display: flex; gap: 10px; align-items: center; }
            .stats-row { display: flex; gap: 15px; margin: 20px 0; }
            .stat-card { background: #f8f9fa; padding: 15px; border-radius: 8px; flex: 1; text-align: center; }
            .stat-number { font-size: 32px; font-weight: bold; color: #2c3e50; }
            .stat-label { color: #7f8c8d; margin-top: 5px; }
            .queue-section { background: #fff; border: 1px solid #ddd; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
            .section-title { font-size: 18px; font-weight: bold; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #3498db; }
            .patient-card { background: #f8f9fa; border-left: 4px solid #3498db; padding: 15px; margin-bottom: 10px; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; }
            .patient-card.waiting { border-left-color: #27ae60; }
            .patient-card.in-progress { border-left-color: #f39c12; }
            .patient-info { flex: 1; }
            .token { font-weight: bold; font-size: 16px; }
            </style>
        `);
        
        // Now setup everything
        this.load_doctors();
        this.setup_events();
    }
    
    load_doctors() {
        frappe.call({
            method: 'hospital_management.hospital_management_system.api.opd_queue.get_available_doctors',
            callback: (r) => {
                if (r.message) {
                    let select = $('#doctor-select');
                    select.html('<option value="">-- Select Doctor --</option>');
                    r.message.forEach(doc => {
                        select.append(`<option value="${doc.name}">${doc.doctor_name} - ${doc.specialization || ''}</option>`);
                    });
                }
            }
        });
    }
    
    setup_events() {
        const me = this;
        
        // Doctor change
        $('#doctor-select').on('change', function() {
            if ($(this).val()) {
                me.load_queue($(this).val());
            }
        });
        
        // Refresh button
        $('#btn-refresh').on('click', function() {
            let doctor = $('#doctor-select').val();
            if (doctor) {
                me.load_queue(doctor);
            } else {
                frappe.msgprint('Please select a doctor first');
            }
        });
        
        // Call patient (using event delegation)
        $(this.wrapper).on('click', '.btn-call-patient', function() {
            me.call_patient();
        });
        
        // Mark complete (using event delegation)
        $(this.wrapper).on('click', '.btn-mark-complete', function() {
            let visit = $(this).data('visit');
            me.mark_complete(visit);
        });
    }
    
    load_queue(doctor) {
        frappe.call({
            method: 'hospital_management.hospital_management_system.api.opd_queue.get_doctor_queue',
            args: { doctor: doctor },
            callback: (r) => {
                if (r.message) {
                    this.display_queue(r.message);
                }
            }
        });
    }
    
    display_queue(queue) {
        // Stats
        let statsHTML = `
            <div class="stat-card"><div class="stat-number">${queue.stats.waiting}</div><div class="stat-label">Waiting</div></div>
            <div class="stat-card"><div class="stat-number">${queue.stats.in_progress}</div><div class="stat-label">In Progress</div></div>
            <div class="stat-card"><div class="stat-number">${queue.stats.completed}</div><div class="stat-label">Completed</div></div>
            <div class="stat-card"><div class="stat-number">${queue.stats.total}</div><div class="stat-label">Total Today</div></div>
        `;
        $('#queue-stats').html(statsHTML);
        
        // Queue sections
        let queueHTML = '';
        
        // Waiting
        if (queue.waiting.length > 0) {
            queueHTML += '<div class="queue-section"><div class="section-title">🟢 Waiting Patients</div>';
            queue.waiting.forEach(visit => {
                queueHTML += `
                    <div class="patient-card waiting">
                        <div class="patient-info">
                            <span class="token">${visit.token_number}</span> - ${visit.patient_name}
                        </div>
                        <button class="btn btn-sm btn-primary btn-call-patient" data-visit="${visit.name}">📞 Call</button>
                    </div>
                `;
            });
            queueHTML += '</div>';
        }
        
        // In Progress
        if (queue.in_progress.length > 0) {
            queueHTML += '<div class="queue-section"><div class="section-title">🟡 In Progress</div>';
            queue.in_progress.forEach(visit => {
                queueHTML += `
                    <div class="patient-card in-progress">
                        <div class="patient-info">
                            <span class="token">${visit.token_number}</span> - ${visit.patient_name}
                        </div>
                        <button class="btn btn-sm btn-success btn-mark-complete" data-visit="${visit.name}">✅ Complete</button>
                    </div>
                `;
            });
            queueHTML += '</div>';
        }
        
        // Completed
        if (queue.completed.length > 0) {
            queueHTML += '<div class="queue-section"><div class="section-title">✅ Completed</div>';
            queue.completed.forEach(visit => {
                queueHTML += `
                    <div class="patient-card">
                        <div class="patient-info">
                            <span class="token">${visit.token_number}</span> - ${visit.patient_name}
                        </div>
                        <span class="badge badge-success">Done</span>
                    </div>
                `;
            });
            queueHTML += '</div>';
        }
        
        if (queueHTML === '') {
            queueHTML = '<p class="text-muted text-center" style="margin-top: 40px;">No patients for today</p>';
        }
        
        $('#queue-container').html(queueHTML);
    }
    
    call_patient() {
        let doctor = $('#doctor-select').val();
        frappe.call({
            method: 'hospital_management.hospital_management_system.api.opd_queue.call_next_patient',
            args: { doctor: doctor },
            callback: (r) => {
                if (r.message && r.message.success) {
                    frappe.show_alert({message: r.message.message, indicator: 'green'}, 5);
                    this.load_queue(doctor);
                }
            },
            error: (r) => {
                frappe.msgprint('No patients waiting');
            }
        });
    }
    
    mark_complete(visitName) {
        frappe.call({
            method: 'hospital_management.hospital_management_system.api.opd_queue.mark_completed',
            args: { visit_name: visitName },
            callback: (r) => {
                if (r.message && r.message.success) {
                    frappe.show_alert({message: r.message.message, indicator: 'green'}, 5);
                    let doctor = $('#doctor-select').val();
                    this.load_queue(doctor);
                }
            }
        });
    }
}