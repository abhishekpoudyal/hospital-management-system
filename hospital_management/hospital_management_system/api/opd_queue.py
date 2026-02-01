import frappe
from frappe import _
from frappe.utils import now_datetime

# This gives you access to Frappe framework
# Like importing tools from a toolbox
"""
frappe.get_doc()      # Get a document
frappe.get_all()      # Get multiple documents
frappe.db.sql()       # Run database queries
frappe.throw()        # Show error messages
"""


@frappe.whitelist()
def get_doctor_queue(doctor):
	"""
	Get current queue for a specific doctor
	Returns patients grouped by status
	"""
	if not doctor:
		frappe.throw(_("Doctor is required"))

	# Get today's visits for this doctor
	visits = frappe.get_all(
		"OPD Visit",
		filters={"doctor": doctor, "visit_date": frappe.utils.today(), "docstatus": ["<", 2]},
		fields=[
			"name",
			"patient",
			"patient_name",
			"token_number",
			"status",
			"visit_time",
			"consultation_start_time",
			"consultation_end_time",
		],
		order_by="token_number asc",
	)

	# Group by status
	queue = {"waiting": [], "in_progress": [], "completed": []}

	for visit in visits:
		status_key = visit.status.lower().replace(" ", "_")
		if status_key in queue:
			queue[status_key].append(visit)

	# Add counts
	queue["stats"] = {
		"waiting": len(queue["waiting"]),
		"in_progress": len(queue["in_progress"]),
		"completed": len(queue["completed"]),
		"total": len(visits),
	}

	return queue


@frappe.whitelist()
def call_next_patient(doctor):
	"""
	Call the next waiting patient for a doctor
	Changes status from Waiting → In Progress
	Records consultation start time
	"""
	if not doctor:
		frappe.throw(_("Doctor is required"))

	# Get next waiting patient
	next_patient = frappe.get_all(
		"OPD Visit",
		filters={
			"doctor": doctor,
			"visit_date": frappe.utils.today(),
			"status": "Waiting",
			"docstatus": ["<", 2],
		},
		fields=["name", "token_number", "patient_name"],
		order_by="token_number asc",
		limit=1,
	)

	if not next_patient:
		frappe.throw(_("No patients waiting"))

	# Update status
	visit = frappe.get_doc("OPD Visit", next_patient[0].name)
	visit.status = "In Progress"
	visit.consultation_start_time = now_datetime()
	visit.save(ignore_permissions=True)

	return {
		"success": True,
		"message": f"Called {visit.patient_name} - {visit.token_number}",
		"visit": visit.name,
		"token": visit.token_number,
		"patient": visit.patient_name,
	}


@frappe.whitelist()
def mark_completed(visit_name):
	"""
	Mark a visit as completed
	Records consultation end time
	"""
	if not visit_name:
		frappe.throw(_("Visit name is required"))

	visit = frappe.get_doc("OPD Visit", visit_name)
	visit.status = "Completed"
	visit.consultation_end_time = now_datetime()
	visit.save(ignore_permissions=True)

	return {"success": True, "message": f"Marked {visit.patient_name} as completed", "visit": visit.name}


@frappe.whitelist()
def get_available_doctors():
	"""
	Get list of all doctors
	"""
	doctors = frappe.get_all(
		"Doctor", fields=["name", "doctor_name", "specialization"], order_by="doctor_name asc"
	)

	return doctors
