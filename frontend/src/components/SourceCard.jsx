import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';

const SourceCard = ({ source }) => {
  const [expanded, setExpanded] = useState(false);

  const relevancePct = Math.round((source.relevance || 0) * 100);
  let badgeClass = 'relevance-med';
  if (relevancePct >= 70) badgeClass = 'relevance-high';

  return (
    <div className="source-item-card" onClick={() => setExpanded(!expanded)}>
      <div className="source-top-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
          <FileText size={15} color="var(--accent-primary)" />
          <span>{source.document}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400 }}>
            (Page {source.page})
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className={`relevance-badge ${badgeClass}`}>
            Relevance: {relevancePct}%
          </span>
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </div>
      </div>

      {expanded && (
        <div className="source-chunk-text" onClick={(e) => e.stopPropagation()}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
            Retrieved Text Chunk #{source.chunk_index !== undefined ? source.chunk_index : ''}:
          </div>
          {source.chunk}
        </div>
      )}
    </div>
  );
};

export default SourceCard;
