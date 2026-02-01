# Copyright (c) 2026, Abhishek Poudyal and contributors
# For license information, please see license.txt

import frappe


def execute(filters=None):
	columns = get_columns()
	data = get_data(filters)

	return columns, data

def get_columns():
	return [
		{"label": "Doctor", "fieldname": "doctor", "fieldtype": "Link", "options": "Doctor", "width": 150},
		{"label": "Doctor Name", "fieldname": "doctor_name", "fieldtype": "Data", "width": 180},
		{"label": "Total Visits", "fieldname": "total_visits", "fieldtype": "Int", "width": 100},
		{"label": "Waiting", "fieldname": "waiting", "fieldtype": "Int", "width": 80},
		{"label": "In Progress", "fieldname": "in_progress", "fieldtype": "Int", "width": 100},
		{"label": "Completed", "fieldname": "completed", "fieldtype": "Int", "width": 100},
	]

def get_data(filters):
	# Safely get date from filters
	date = frappe.utils.today()

	if filters and filters.get("date"):
		date = filters.get("date")

	# SQL query with status breakdown
	query = """
		SELECT
			opd.doctor,
			opd.doctor_name,
			COUNT(*) as total_visits,
			SUM(CASE WHEN opd.status = 'Waiting' THEN 1 ELSE 0 END) as waiting,
			SUM(CASE WHEN opd.status = 'In Progress' THEN 1 ELSE 0 END) as in_progress,
			SUM(CASE WHEN opd.status = 'Completed' THEN 1 ELSE 0 END) as completed
		FROM
			`tabOPD Visit` opd
		WHERE
			opd.visit_date = %s
			AND opd.status != 'Cancelled'
			AND opd.docstatus != 2
		GROUP BY
			opd.doctor, opd.doctor_name
		ORDER BY
			total_visits DESC
	"""

	data = frappe.db.sql(query, (date,), as_dict=1)

	return data