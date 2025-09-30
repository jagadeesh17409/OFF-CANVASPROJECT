// src/App.jsx

// ---------- Imports ----------
import React, { useEffect, useState } from "react"; // React core + hooks
import { Button, Card } from "react-bootstrap";    // Bootstrap UI components
import { toast, ToastContainer } from "react-toastify"; // Toast notifications
import "react-toastify/dist/ReactToastify.css";    // Toastify styles
import api from "./api";                           // Axios instance for API calls
import SegmentOffcanvas from "./components/SegmentOffcanvas"; // Offcanvas sidebar
import "./App.css";                                // Custom + Bootstrap CSS

/**
 * App Component
 * ----------------------------
 * Main container for the Audience app.
 *
 * Responsibilities:
 *   - Fetches and displays all saved segments (in cards)
 *   - Opens/closes the Offcanvas for creating or editing segments
 *   - Handles CRUD operations (Create, Read, Update, Delete)
 */
export default function App() {
  // ---------- STATE ----------
  const [segments, setSegments] = useState([]);            // all saved segments
  const [showOffcanvas, setShowOffcanvas] = useState(false); // toggle sidebar
  const [editingSegment, setEditingSegment] = useState(null); // currently editing

  // ---------- FETCH SEGMENTS ----------
  // Loads all segments from the API (json-server backend)
  const loadSegments = async () => {
    try {
      const res = await api.get("/segments"); // GET /segments
      setSegments(res.data || []);            // update state
    } catch (err) {
      console.error("Failed to load segments:", err);
      setSegments([]); // fallback empty list
    }
  };

  // Run once when the component mounts → load initial data
  useEffect(() => {
    loadSegments();
  }, []);

  // ---------- SAVE / UPDATE SEGMENT ----------
  /**
   * Save handler for new or edited segments.
   * - segPayload: object or array of segment(s) to save
   * - isEdit: whether this is an update or create
   */
  const handleSaveSegment = async (segPayload, isEdit) => {
    try {
      if (isEdit && segPayload.id != null) {
        // ✅ Update existing segment
        await api.put(`/segments/${segPayload.id}`, segPayload);
        toast.success("Segment updated!");
      } else {
        // ✅ Create new segment(s)
        if (Array.isArray(segPayload)) {
          // If multiple → loop and POST each one
          for (let seg of segPayload) {
            await api.post("/segments", seg);
          }
          toast.success("Multiple segments added!");
        } else {
          // Single object → POST
          await api.post("/segments", segPayload);
          toast.success("Segment added!");
        }
      }
      await loadSegments(); // refresh list after save
    } catch (err) {
      console.error("handleSaveSegment error:", err);
      toast.error("Failed to save segment(s).");
    }
  };

  // ---------- DELETE SEGMENT ----------
  /**
   * Delete handler for removing a segment by ID.
   */
  const handleDeleteSegment = async (id) => {
    // Confirm deletion with user
    if (!window.confirm("Delete this segment?")) return;
    try {
      await api.delete(`/segments/${id}`); // API call
      // Optimistically remove from local state
      setSegments((prev) => prev.filter((s) => s.id !== id));
      toast.info("Segment deleted!");
    } catch (err) {
      console.error("delete segment error:", err);
      toast.error("Failed to delete segment.");
    }
  };

  // ---------- RENDER ----------
  return (
    <div className="app-container">
      {/* Toast notifications (auto close after 2s) */}
      <ToastContainer position="top-right" autoClose={2000} />

      {/* Header row: Title + Save button */}
      <div className="header">
        <h3>View Audience</h3>
        <Button
          className="btn-save"
          onClick={() => {
            setEditingSegment(null);   // new segment mode
            setShowOffcanvas(true);    // open sidebar
          }}
        >
          Save segment
        </Button>
      </div>

      {/* Card grid → Bootstrap row (3 cards per row using col-md-4) */}
      <div className="row">
        {segments.map((s, segIndex) => (
          <div key={s.id || `seg-${segIndex}`} className="col-md-4 mb-3">
            {/* Custom dark card */}
            <Card className="custom-card">
              <Card.Body>
                {/* Segment title */}
                <h5 className="card-title">Segment: {s.segment_name}</h5>

                {/* Schema field list */}
                {s.schema && s.schema.length > 0 ? (
                  s.schema.map((obj, i) => {
                    const field = Object.keys(obj)[0] || `field-${i}`; // field name
                    const val = obj[field];                            // field value
                    return (
                      <p key={`${s.id || segIndex}-${field}-${i}`} className="card-text">
                        <b>{field}:</b> {String(val)}
                      </p>
                    );
                  })
                ) : (
                  // If no fields exist
                  <p className="text-muted">No schema fields added</p>
                )}

                {/* Action buttons (Edit / Delete) */}
                <div className="btn-group">
                  {/* Edit → open Offcanvas with this segment */}
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setEditingSegment(s);
                      setShowOffcanvas(true);
                    }}
                  >
                    Edit
                  </Button>

                  {/* Delete → confirm + remove */}
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDeleteSegment(s.id)}
                  >
                    Delete
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </div>
        ))}
      </div>

      {/* Offcanvas sidebar (for add/edit segment) */}
      <SegmentOffcanvas
        show={showOffcanvas}
        handleClose={() => {
          setShowOffcanvas(false); // hide
          setEditingSegment(null); // reset editing
          loadSegments();          // reload after closing
        }}
        onSave={handleSaveSegment}
        editing={editingSegment}
      />
    </div>
  );
}
