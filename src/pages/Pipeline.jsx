import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Phone, MapPin, DollarSign } from 'lucide-react';

const STAGES = [
  { id: 'new_lead', label: 'New Lead' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'interested', label: 'Interested' },
  { id: 'site_visit_scheduled', label: 'Site Visit Scheduled' },
  { id: 'negotiation', label: 'Negotiation' },
  { id: 'closed', label: 'Closed' },
  { id: 'lost', label: 'Lost' },
];

export default function Pipeline() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchLeads(); }, []);

  async function fetchLeads() {
    setLoading(true);
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false });
    setLeads(data || []);
    setLoading(false);
  }

  function getLeadsByStage(stageId) {
    return leads.filter(l => l.stage === stageId);
  }

  async function onDragEnd(result) {
    const { draggableId, destination, source } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStage = destination.droppableId;
    const leadId = draggableId;

    // Optimistic update
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, stage: newStage } : l));

    // Update in Supabase
    await supabase.from('leads').update({ stage: newStage }).eq('id', leadId);
  }

  function formatBadgeClass(val) {
    if (!val) return '';
    return val.replace(/_/g, '-').replace(/\s+/g, '-').toLowerCase();
  }

  if (loading) return <div className="loading-spinner"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Lead Pipeline</h1>
          <p>Drag and drop leads between stages</p>
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          {leads.length} total leads
        </div>
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {STAGES.map(stage => {
            const stageLeads = getLeadsByStage(stage.id);
            return (
              <div className="kanban-column" key={stage.id}>
                <div className="kanban-column-header">
                  <span className="kanban-column-title">{stage.label}</span>
                  <span className="kanban-column-count">{stageLeads.length}</span>
                </div>
                <Droppable droppableId={stage.id}>
                  {(provided, snapshot) => (
                    <div
                      className="kanban-column-body"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      style={{
                        background: snapshot.isDraggingOver ? 'rgba(99,102,241,0.05)' : 'transparent',
                        borderRadius: 'var(--radius-md)',
                        transition: 'background 0.2s',
                        minHeight: 100,
                      }}
                    >
                      {stageLeads.map((lead, index) => (
                        <Draggable key={lead.id} draggableId={String(lead.id)} index={index}>
                          {(provided, snapshot) => (
                            <div
                              className="kanban-card"
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                boxShadow: snapshot.isDragging ? 'var(--shadow-lg)' : undefined,
                                opacity: snapshot.isDragging ? 0.9 : 1,
                              }}
                            >
                              <div className="kanban-card-name">{lead.name || 'Unnamed'}</div>
                              <div className="kanban-card-detail">
                                <Phone size={13} /> {lead.phone || '-'}
                              </div>
                              <div className="kanban-card-detail">
                                <DollarSign size={13} /> {lead.budget_range || '-'}
                              </div>
                              <div className="kanban-card-detail">
                                <MapPin size={13} /> {lead.preferred_location || '-'}
                              </div>
                              <div className="kanban-card-footer">
                                <span className={`badge ${formatBadgeClass(lead.interest_level)}`}>
                                  {lead.interest_level || '-'}
                                </span>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
