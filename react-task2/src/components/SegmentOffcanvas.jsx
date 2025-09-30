// src/components/SegmentOffcanvas.jsx
// ------------------------------------------------------------
// Component: SegmentOffcanvas
// Purpose:   A side panel (offcanvas) UI for creating or editing
//            "segments" that contain a name and multiple schema fields.
// ------------------------------------------------------------

import React, { useEffect, useState } from "react";
import { Offcanvas, Button, Form } from "react-bootstrap";
import { toast } from "react-toastify";
import "./SegmentOffcanvas.css";

// ------------------------------------------------------------
// Predefined schema field options (user can pick from these).
// Each option has a label (shown in dropdown) and a value (stored).
// ------------------------------------------------------------
const SCHEMA_OPTIONS = [
  { label: "First Name", value: "first_name" },
  { label: "Last Name", value: "last_name" },
  { label: "Gender", value: "gender" },
  { label: "Age", value: "age" },
  { label: "Account Name", value: "account_name" },
  { label: "City", value: "city" },
  { label: "State", value: "state" }
];

// ------------------------------------------------------------
// Helper function: Generate a unique ID string for field rows.
// Used to ensure each field row has a unique key.
// ------------------------------------------------------------
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function SegmentOffcanvas({ show, handleClose, onSave, editing }) {
  // ------------------------------------------------------------
  // State: schemas
  // - Represents one or more "segment" objects.
  // - Each schema = { id, segment_name, pendingField, fields[] }
  // - fields[] = array of field objects { fid, field, value }
  // ------------------------------------------------------------
  const [schemas, setSchemas] = useState([
    { id: null, segment_name: "", pendingField: "", fields: [{ fid: uid(), field: "", value: "" }] }
  ]);

  // State: isEdit
  // - True if editing an existing segment, false if adding new
  const [isEdit, setIsEdit] = useState(false);

  // ------------------------------------------------------------
  // Effect: When `editing` is provided, switch to edit mode and
  // populate schemas with existing data. Otherwise, reset schemas.
  // Runs whenever `editing` or `show` changes.
  // ------------------------------------------------------------
  useEffect(() => {
    if (editing) {
      setIsEdit(true);
      setSchemas([
        {
          id: editing.id,
          segment_name: editing.segment_name,
          pendingField: "",
          fields: editing.schema.map((obj) => {
            const key = Object.keys(obj)[0];
            return { fid: uid(), field: key, value: obj[key] };
          })
        }
      ]);
    } else if (show) {
      setIsEdit(false);
      setSchemas([{ id: null, segment_name: "", pendingField: "", fields: [{ fid: uid(), field: "", value: "" }] }]);
    }
  }, [editing, show]);

  // ------------------------------------------------------------
  // Helper: Get a list of selected field keys inside a schema.
  // Excludes empty (unselected) fields.
  // ------------------------------------------------------------
  const getSelectedFields = (schema) => schema.fields.map(f => f.field).filter(Boolean);

  // Helper: Return available options for "Add field" dropdown
  // (all options not already selected).
  const getAvailableAddOptions = (schema) => {
    const selected = getSelectedFields(schema);
    return SCHEMA_OPTIONS.filter(o => !selected.includes(o.value));
  };

  // Helper: Return options for a specific field row.
  // Includes its current value + all unused options.
  const getOptionsForField = (schema, fieldIndex) => {
    const selected = getSelectedFields(schema);
    const current = schema.fields[fieldIndex].field;
    return SCHEMA_OPTIONS.filter(o => o.value === current || !selected.includes(o.value));
  };

  // ------------------------------------------------------------
  // FIELD OPERATIONS
  // ------------------------------------------------------------

  // Add a new field row using the "pendingField" dropdown selection
  const addFieldFromChooser = (schemaIndex) => {
    const copy = [...schemas];
    const chosen = copy[schemaIndex].pendingField;
    if (!chosen) {
      toast.error("Select a field to add");
      return;
    }
    copy[schemaIndex].fields = [
      ...copy[schemaIndex].fields,
      { fid: uid(), field: chosen, value: "" }
    ];
    copy[schemaIndex].pendingField = ""; // reset dropdown
    setSchemas(copy);
  };

  // Remove a field row at given index
  const removeField = (schemaIndex, fieldIndex) => {
    const copy = [...schemas];
    copy[schemaIndex].fields = copy[schemaIndex].fields.filter((_, idx) => idx !== fieldIndex);
    setSchemas(copy);
  };

  // Change which field type is selected in a row
  const changeField = (schemaIndex, fieldIndex, field) => {
    const copy = [...schemas];
    copy[schemaIndex].fields[fieldIndex].field = field;
    copy[schemaIndex].fields[fieldIndex].value = ""; // reset value when type changes
    setSchemas(copy);
  };

  // Update the input value of a field row
  const changeValue = (schemaIndex, fieldIndex, value) => {
    const copy = [...schemas];
    copy[schemaIndex].fields[fieldIndex].value = value;
    setSchemas(copy);
  };

  // Set the currently selected pending field in "Add field" dropdown
  const setPendingField = (schemaIndex, value) => {
    const copy = [...schemas];
    copy[schemaIndex].pendingField = value;
    setSchemas(copy);
  };

  // Update the segment name input for a schema
  const changeSegmentName = (schemaIndex, name) => {
    const copy = [...schemas];
    copy[schemaIndex].segment_name = name;
    setSchemas(copy);
  };

  // Add another empty schema block (used only in create mode)
  const addNewSchema = () => {
    setSchemas([
      ...schemas,
      { id: null, segment_name: "", pendingField: "", fields: [{ fid: uid(), field: "", value: "" }] }
    ]);
  };

  // ------------------------------------------------------------
  // SAVE HANDLER
  // - Prepares payload based on edit/create mode
  // - Calls parent `onSave` callback
  // - Shows success notification
  // - Closes offcanvas
  // ------------------------------------------------------------
  const handleSave = async () => {
    if (isEdit) {
      // Editing: save only first schema
      const seg = schemas[0];
      const payload = {
        id: seg.id,
        segment_name: seg.segment_name,
        schema: seg.fields.filter(f => f.field && f.value).map(f => ({ [f.field]: f.value }))
      };
      await onSave(payload, true);
      toast.success("Segment updated!");
    } else {
      // Creating: save all schemas
      const payloads = schemas.map(seg => ({
        segment_name: seg.segment_name,
        schema: seg.fields.filter(f => f.field && f.value).map(f => ({ [f.field]: f.value }))
      }));
      await onSave(payloads, false);
      toast.success("Segment(s) added!");
    }
    handleClose();
  };

  // ------------------------------------------------------------
  // RENDER: Offcanvas component UI
  // ------------------------------------------------------------
  return (
    <Offcanvas show={show} onHide={handleClose} placement="end" className="offcanvas-custom">
      {/* Header with title (Edit / Add) and close button */}
      <Offcanvas.Header closeButton className="offcanvas-header-custom">
        <Offcanvas.Title>{isEdit ? "Edit Segment" : "Add Segment(s)"}</Offcanvas.Title>
      </Offcanvas.Header>

      <Offcanvas.Body className="offcanvas-body-custom">
        {/* Loop through each schema and render its UI */}
        {schemas.map((schema, schemaIndex) => (
          <div key={schemaIndex} className="schema-box">
            
            {/* Segment Name input */}
            <Form.Group className="mb-3">
              <Form.Label>Segment Name</Form.Label>
              <Form.Control
                value={schema.segment_name}
                onChange={(e) => changeSegmentName(schemaIndex, e.target.value)}
                placeholder="Enter segment name"
              />
            </Form.Group>

            {/* Existing fields inside this schema */}
            {schema.fields.map((row, fieldIndex) => (
              <div key={row.fid} className="d-flex mb-2 schema-row">
                {/* Dropdown for field type */}
                <Form.Select
                  value={row.field}
                  onChange={(e) => changeField(schemaIndex, fieldIndex, e.target.value)}
                  className="schema-field"
                >
                  <option value="">Select Field</option>
                  {getOptionsForField(schema, fieldIndex).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Form.Select>

                {/* Input for field value */}
                <Form.Control
                  className="ms-2 schema-value"
                  value={row.value}
                  onChange={(e) => changeValue(schemaIndex, fieldIndex, e.target.value)}
                  placeholder="Enter value"
                />

                {/* Remove field button */}
                <Button
                  variant="outline-danger"
                  size="sm"
                  className="ms-2"
                  onClick={() => removeField(schemaIndex, fieldIndex)}
                >
                  -
                </Button>
              </div>
            ))}

            {/* Add new field section: dropdown + Add button */}
            <div className="d-flex align-items-center mt-2 add-field-controls">
              <Form.Select
                value={schema.pendingField || ""}
                onChange={(e) => setPendingField(schemaIndex, e.target.value)}
                className="add-field-select"
              >
                <option value="">Add field</option>
                {getAvailableAddOptions(schema).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </Form.Select>

              <Button
                variant="link"
                size="sm"
                className="add-field-btn"
                onClick={() => addFieldFromChooser(schemaIndex)}
                disabled={!schema.pendingField}
              >
                Add field
              </Button>
            </div>
          </div>
        ))}

        {/* Button to add another schema (only in create mode) */}
        {!isEdit && (
          <Button variant="secondary" className="mb-3 w-100 add-schema-btn" onClick={addNewSchema}>
            + Add another schema
          </Button>
        )}

        {/* Footer buttons: Save / Cancel */}
        <div className="d-flex justify-content-between action-buttons">
          <Button variant="success" onClick={handleSave} className="me-2">
            {isEdit ? "Update Segment" : "Save Segment(s)"}
          </Button>
          <Button variant="light" onClick={handleClose}>Cancel</Button>
        </div>
      </Offcanvas.Body>
    </Offcanvas>
  );
}
