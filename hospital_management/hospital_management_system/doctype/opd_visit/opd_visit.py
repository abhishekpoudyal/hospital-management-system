# Copyright (c) 2026, Abhishek Poudyal and contributors
# For license information, please see license.txt

import frappe
from frappe.model.document import Document


class OPDVisit(Document):
    def before_save(self):
        """
        This function runs automatically BEFORE saving the document
        """
        # Generate token number if it doesn't exist
        if not self.token_number:
            self.token_number = self.generate_token()
    
    def generate_token(self):
        """
        Generate sequential token number for doctor's daily queue
        Returns: TOKEN-001, TOKEN-002, etc.
        """
        # Count existing visits for this doctor today
        count = frappe.db.count('OPD Visit', {
            'doctor': self.doctor,           # Only this doctor
            'visit_date': self.visit_date,   # Only today
            'name': ['!=', self.name]        # Exclude current record (for edits)
        })
        
        # Generate next token number
        # Format: TOKEN-001, TOKEN-002, TOKEN-003...
        # :03d means 3 digits with leading zeros
        token = f"TOKEN-{count + 1:03d}"
        
        return token




