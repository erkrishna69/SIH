import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { AdminService } from '../../services/admin.service';
import { Facility, Officer, Priority } from '../../types/admin.types';
import { DateTimePicker } from '../../components/ui/DateTimePicker';

interface AssignInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssignedSuccess: () => void;
}

export const AssignInspectionModal: React.FC<AssignInspectionModalProps> = ({
  isOpen, onClose, onAssignedSuccess,
}) => {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [officers, setOfficers] = useState<Officer[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('');
  const [selectedInspectorId, setSelectedInspectorId] = useState<string>('');
  const [scheduledDate, setScheduledDate] = useState<string>('');
  const [priority, setPriority] = useState<Priority>('NORMAL');
  const [notes, setNotes] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setSuccessMsg(null);
      const now = new Date();
      now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
      setScheduledDate(now.toISOString().slice(0, 16));

      AdminService.getFacilities().then((res) => {
        if (res.success && res.data) {
          setFacilities(res.data);
          if (res.data.length > 0) setSelectedFacilityId(res.data[0]._id);
        }
      });
      AdminService.getOfficers().then((res) => {
        if (res.success && res.data) {
          const inspectors = res.data.filter((o) => o.role === 'OFFICER' || o.role === 'INSPECTOR');
          setOfficers(inspectors.length > 0 ? inspectors : res.data);
          if (inspectors.length > 0) setSelectedInspectorId(inspectors[0].id);
        }
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    if (!selectedFacilityId || !selectedInspectorId || !scheduledDate) {
      setError('Please select both a facility and an assigned inspector.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await AdminService.assignInspection({
        facilityId: selectedFacilityId, inspectorId: selectedInspectorId,
        scheduledDate: new Date(scheduledDate).toISOString(), priority, notes,
      });
      if (res.success) {
        setSuccessMsg('Inspection duty assigned and dispatched via WebSocket!');
        setTimeout(() => { onAssignedSuccess(); onClose(); }, 1200);
      } else {
        setError(res.error || 'Failed to assign inspection duty.');
      }
    } catch (err: any) {
      setError(err.message || 'Network error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-panel max-w-lg w-full p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-n-text-muted hover:text-n-text-primary transition-colors cursor-pointer" aria-label="Close">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-n-text-primary">Assign Inspection Duty</h3>
            <p className="text-xs text-n-text-muted">Select a facility and assign a field officer for on-site audit</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/5 border border-red-500/20 flex items-start space-x-2.5 text-xs text-red-400 animate-fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20 text-emerald-400 flex items-start space-x-2.5 text-xs animate-fade-in">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">Select Facility / Center <span className="text-red-400">*</span></label>
            <select value={selectedFacilityId} onChange={(e) => setSelectedFacilityId(e.target.value)}
              className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary input-field cursor-pointer" required>
              {facilities.map((fac) => (<option key={fac._id} value={fac._id}>[{fac.facilityCode}] {fac.name} — {fac.category}</option>))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">Assign Field Inspector <span className="text-red-400">*</span></label>
            <select value={selectedInspectorId} onChange={(e) => setSelectedInspectorId(e.target.value)}
              className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary input-field cursor-pointer" required>
              {officers.map((off) => (<option key={off.id} value={off.id}>[{off.officerId}] {off.name} ({off.jurisdictionZone})</option>))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <DateTimePicker value={scheduledDate} onChange={setScheduledDate} label="Date & Time *" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">Priority <span className="text-red-400">*</span></label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary input-field cursor-pointer">
                <option value="LOW">Low</option>
                <option value="NORMAL">Normal</option>
                <option value="HIGH">High (Urgent Check)</option>
                <option value="URGENT">Critical / Immediate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-n-text-secondary mb-1.5">Instructions / Notes (Optional)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Check patient attendance, clean drinking water, and medicine stock."
              rows={2} className="w-full bg-n-surface border border-n-border rounded-lg p-2.5 text-sm text-n-text-primary input-field placeholder-n-text-dim resize-none" />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-n-border">
            <button type="button" onClick={onClose} className="btn-secondary text-sm cursor-pointer">Cancel</button>
            <button type="submit" disabled={isLoading} className="btn-primary text-sm inline-flex items-center space-x-1.5 cursor-pointer">
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{isLoading ? 'Assigning...' : 'Assign Duty'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
