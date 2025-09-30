import React from "react";                // Import React for component creation
import { Card, Button } from "react-bootstrap"; // Import Bootstrap components
import "./SegmentCard.css";               // Import custom CSS for styling

/**
 * SegmentCard Component
 * ---------------------
 * This component is responsible for rendering a single "segment"
 * inside a styled Bootstrap Card.
 *
 * Props:
 * - segment: Object containing segment details (name + schema fields)
 * - onEdit: Function called when "Edit" button is clicked
 * - onDelete: Function called when "Delete" button is clicked
 */
export default function SegmentCard({ segment, onEdit, onDelete }) {
  return (
    // ==== Outer Card container ====
    // Uses Bootstrap's Card with custom classes (dark theme + shadow)
    <Card className="mb-4 shadow text-white segment-card">

      {/* ==== Card body content ==== */}
      <Card.Body>

        {/* ==== Segment Title ==== */}
        {/* Display the name of the segment */}
        <h5 className="card-title mb-3">{segment.segment_name}</h5>

        {/* ==== Schema Fields ==== */}
        {/* If schema exists and has items, render each field */}
        {segment.schema && segment.schema.length > 0 ? (
          segment.schema.map((obj, i) => {
            const field = Object.keys(obj)[0]; // Get field name (key)
            const val = obj[field];            // Get field value
            return (
              // Render field name + value as a paragraph
              <p key={`${segment.id}-${i}`} className="card-text">
                <b>{field}:</b> {String(val)}
              </p>
            );
          })
        ) : (
          // If no schema fields exist, show a placeholder text
          <p className="text-muted">No schema fields added</p>
        )}

        {/* ==== Action Buttons (Edit + Delete) ==== */}
        <div className="d-flex gap-2 mt-3">
          {/* Edit button calls the onEdit function and passes the segment */}
          <Button size="sm" variant="info" onClick={() => onEdit(segment)}>
            Edit
          </Button>

          {/* Delete button calls onDelete function and passes the segment ID */}
          <Button size="sm" variant="danger" onClick={() => onDelete(segment.id)}>
            Delete
          </Button>
        </div>

      </Card.Body>
    </Card>
  );
}
