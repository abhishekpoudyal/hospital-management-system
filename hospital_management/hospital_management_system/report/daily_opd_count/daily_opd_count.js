// Copyright (c) 2026, Abhishek Poudyal and contributors
// For license information, please see license.txt

frappe.query_reports["Daily OPD Count"] = {
	"filters": [
		{
            "fieldname": "date",
            "label": __("Date"),
            "fieldtype": "Date",
            "default": frappe.datetime.get_today(),
            "reqd": 1
        }

	]
};
