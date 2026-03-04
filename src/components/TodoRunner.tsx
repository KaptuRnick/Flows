import React, { useState, useEffect } from 'react';
import { useApp } from '../store';
import { Todo, Step, Point, TodoStepState } from '../types';
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, List, Scan, Check, X, RotateCcw, RefreshCw, ThumbsUp, ThumbsDown, Plus } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { AutoResizeTextarea } from './AutoResizeTextarea';
import { v4 as uuidv4 } from 'uuid';
import { AnalyticsService } from '../services/analyticsService';
import { calculateAccuracy } from '../services/flowComparisonService';

interface TodoRunnerProps {
  todoId: string;
  onBack: () => void;
}

export const TodoRunner: React.FC<TodoRunnerProps> = ({ todoId, onBack }) => {
  const { todos, updateTodo, archiveTodo, history, flows } = useApp();
  const todo = todos.find(t => t.id === todoId);
  const [viewMode, setViewMode] = useState<'focus' | 'list'>('focus');
  const [focusedStepId, setFocusedStepId] = useState<string | null>(null);
  const [focusedPointId, setFocusedPointId] = useState<string | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [completedFlowId, setCompletedFlowId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const currentStep = todo?.steps.find(s => s.id === todo.currentStepId);

  // Scroll to current step in list view
  useEffect(() => {
    if (viewMode === 'list' && todo?.currentStepId) {
      // Small delay to ensure DOM is ready if we just switched view
      const timer = setTimeout(() => {
        const element = document.getElementById(`step-${todo.currentStepId}`);
        if (element) {
          element.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [viewMode, todo?.currentStepId]);

  // Auto-advance BEGIN step
  useEffect(() => {
    if (todo && currentStep?.type === 'begin') {
        const nextStepId = getNextStepId(currentStep);
        if (nextStepId) {
            // Transition immediately
            const currentState = todo.stepStates[currentStep.id] || { stepId: currentStep.id, isCompleted: false, pointsCompleted: {} };
            const updatedStepStates = {
              ...todo.stepStates,
              [currentStep.id]: {
                ...currentState,
                isCompleted: true
              }
            };
            
            // Skip already completed steps
            const targetStepId = skipCompletedSteps(nextStepId, updatedStepStates);
            
            updateTodo({
                ...todo,
                currentStepId: targetStepId,
                stepStates: updatedStepStates,
                history: [...todo.history, currentStep.id],
                isCompleted: targetStepId === null,
                completedAt: targetStepId === null ? Date.now() : undefined
            });
        }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep?.id, todo]); // Added todo to deps

  if (!todo && !showSummary) return (
    <div className="flex flex-col items-center justify-center h-screen bg-bg p-6 text-center transition-colors duration-300">
      <div className="bg-bg p-8 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 max-w-md w-full">
        <X size={48} className="text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-ink mb-2">Todo not found</h2>
        <p className="text-slate-500 mb-6">The task you are looking for does not exist or has been deleted.</p>
        <button 
          onClick={onBack}
          className="w-full py-3 bg-ink text-bg rounded-xl font-bold hover:opacity-90 transition-all"
        >
          Go Back
        </button>
      </div>
    </div>
  );

  // Helper to find next step
  const getNextStepId = (step: Step, decision?: 'yes' | 'no'): string | null => {
    if (step.type === 'end') return null;

    if (step.type === 'begin') {
        // BEGIN always goes to next step (N+1)
        const index = todo.steps.findIndex(s => s.id === step.id);
        if (index >= 0 && index < todo.steps.length - 1) return todo.steps[index + 1].id;
        return null;
    }

    if (step.type === 'task') {
      // If alternativeTargetId points to an END step or any other step
      if (step.alternativeTargetId) return step.alternativeTargetId;
      
      // Default: N + 1
      const index = todo.steps.findIndex(s => s.id === step.id);
      if (index >= 0 && index < todo.steps.length - 1) return todo.steps[index + 1].id;
      return null;
    } else {
      // Ask
      const isSwapped = !!step.areAnswersSwapped;
      
      // Determine which decision leads to which path
      // Default path (N+1) is YES if not swapped, NO if swapped
      // Alternative path is NO if not swapped, YES if swapped
      
      // If decision is YES:
      //   if swapped -> Alternative
      //   if !swapped -> Default
      
      // If decision is NO:
      //   if swapped -> Default
      //   if !swapped -> Alternative

      const leadsToAlternative = (decision === 'yes' && isSwapped) || (decision === 'no' && !isSwapped);
      
      if (leadsToAlternative) {
        if (step.alternativeTargetId) return step.alternativeTargetId;
        // If no alternative target, it might be an implicit end or error, but let's assume end of flow if no target
        return null; 
      } else {
        // Leads to Default (N+1)
        const index = todo.steps.findIndex(s => s.id === step.id);
        if (index >= 0 && index < todo.steps.length - 1) return todo.steps[index + 1].id;
        return null;
      }
    }
  };

  const skipCompletedSteps = (startStepId: string | null, currentStates: Record<string, TodoStepState>): string | null => {
    let nextId = startStepId;
    // To prevent infinite loops in case of cycles where all steps are completed
    const visited = new Set<string>();
    
    while (nextId && !visited.has(nextId)) {
      visited.add(nextId);
      const step = todo.steps.find(s => s.id === nextId);
      if (!step || step.type === 'end') return null;
      
      const state = currentStates[nextId];
      if (!state?.isCompleted) return nextId;
      
      // Step is completed, find where it leads based on stored decision
      nextId = getNextStepId(step, state.decision);
    }
    return null;
  };

  const handlePointToggle = (stepId: string, pointId: string) => {
    const currentState = todo.stepStates[stepId] || { stepId, isCompleted: false, pointsCompleted: {} };
    const newPointsCompleted = {
      ...currentState.pointsCompleted,
      [pointId]: !currentState.pointsCompleted[pointId]
    };
    
    const step = todo.steps.find(s => s.id === stepId);
    const hasPoints = step?.points && step.points.length > 0;
    const allDone = hasPoints && step.points.every(p => newPointsCompleted[p.id]);

    if (allDone && step?.type === 'task') {
      completeStep(undefined, newPointsCompleted);
    } else {
      // If not all done, ensure the step is marked as incomplete
      // "if any point is marked as uncompleted, the entire step is marked as uncompleted"
      updateTodo({
        ...todo,
        stepStates: {
          ...todo.stepStates,
          [stepId]: {
            ...currentState,
            isCompleted: false, 
            pointsCompleted: newPointsCompleted
          }
        }
      });
    }
  };

  const transitionToStep = (targetStepId: string | null, fromStepId: string | null, isBack: boolean = false) => {
    if (targetStepId === null) {
      updateTodo({
        ...todo,
        currentStepId: null,
        isCompleted: true,
        completedAt: Date.now()
      });
      return;
    }

    const newStepStates = { ...todo.stepStates };
    const existingState = newStepStates[targetStepId] || { pointsCompleted: {} };
    
    // If going back, we need to reset the target step (N) as incomplete and uncheck all points
    // "using the previous button while in step N+1 is like unmarking step N as done"
    let targetPointsCompleted = existingState.pointsCompleted;
    let targetIsCompleted = existingState.isCompleted;

    if (isBack) {
        targetIsCompleted = false;
        targetPointsCompleted = {}; // Reset all points
    }

    // Update the target step state
    newStepStates[targetStepId] = {
      ...existingState,
      stepId: targetStepId,
      isCompleted: targetIsCompleted,
      pointsCompleted: targetPointsCompleted,
      decision: undefined,
      // Only update previousStepId if we are moving forward (not via back button)
      previousStepId: isBack 
        ? (existingState.previousStepId ?? null) 
        : fromStepId
    };

    // Update history: if moving forward, add to history. If moving back, we might want to trim it?
    let newHistory = [...todo.history];
    if (!isBack && fromStepId) {
      newHistory.push(fromStepId);
    } else if (isBack) {
      // If we go back, we remove the last item from history
      newHistory.pop();
    }

    updateTodo({
      ...todo,
      currentStepId: targetStepId,
      history: newHistory,
      stepStates: newStepStates,
      isCompleted: false,
      completedAt: undefined
    });
  };

  const handleBack = () => {
    const currentState = todo.stepStates[todo.currentStepId || ''];
    if (!currentState || !currentState.previousStepId) {
      // Fallback to history if previousStepId is not set (e.g. for old todos)
      if (todo.history.length === 0) return;
      const previousStepId = todo.history[todo.history.length - 1];
      transitionToStep(previousStepId, todo.currentStepId || null, true);
      return;
    }
    
    transitionToStep(currentState.previousStepId, todo.currentStepId || null, true);
  };

  const completeStep = (decision?: 'yes' | 'no', pointsCompletedOverride?: Record<string, boolean>) => {
    if (!currentStep) return;

    const nextStepId = getNextStepId(currentStep, decision);
    
    // Mark current as completed in its state
    // "the action of the 'next step' button while in step N is equivalent to checking checkbox N as done"
    // So we must ensure all points are marked as completed
    const currentState = todo.stepStates[currentStep.id] || { stepId: currentStep.id, isCompleted: false, pointsCompleted: {} };
    
    let finalPointsCompleted = pointsCompletedOverride || currentState.pointsCompleted;
    
    // If completing a task step, mark all points as done
    if (currentStep.type === 'task') {
        const allPointsMap: Record<string, boolean> = {};
        currentStep.points.forEach(p => {
            allPointsMap[p.id] = true;
        });
        finalPointsCompleted = allPointsMap;
    }

    const updatedStepStates = {
      ...todo.stepStates,
      [currentStep.id]: {
        ...currentState,
        isCompleted: true,
        decision,
        pointsCompleted: finalPointsCompleted
      }
    };

    // We use transitionToStep to handle the move to next step
    // But we need to pass the updated states because transitionToStep will modify them further
    
    // Let's inline the logic to avoid state sync issues with multiple updates
    const currentIndex = todo.steps.findIndex(s => s.id === currentStep.id);
    const nextStepIndex = nextStepId ? todo.steps.findIndex(s => s.id === nextStepId) : -1;
    const isBackwardMove = nextStepIndex !== -1 && nextStepIndex <= currentIndex;

    const targetStepId = isBackwardMove ? nextStepId : skipCompletedSteps(nextStepId, updatedStepStates);
    const fromStepId = currentStep.id;

    // Check if target step is an END step
    const targetStep = todo.steps.find(s => s.id === targetStepId);
    if (targetStepId === null || targetStep?.type === 'end') {
      // Auto-archive immediately
      handleArchive(updatedStepStates, fromStepId);
      return;
    }

    const finalStepStates = { ...updatedStepStates };

    // Reset steps if it's a backward move (loop)
    if (isBackwardMove && nextStepIndex !== -1) {
      // Reset all steps from the target back to the current step
      // This ensures the loop can be executed again without skipping steps
      for (let i = nextStepIndex; i <= currentIndex; i++) {
        const stepIdToReset = todo.steps[i].id;
        if (finalStepStates[stepIdToReset]) {
          finalStepStates[stepIdToReset] = {
            ...finalStepStates[stepIdToReset],
            isCompleted: false,
            decision: undefined,
            pointsCompleted: {}
          };
        }
      }
    }

    const existingTargetState = finalStepStates[targetStepId] || { pointsCompleted: {} };
    
    // Update the target step state while preserving points and set its previousStepId
    finalStepStates[targetStepId] = {
      ...existingTargetState,
      stepId: targetStepId,
      isCompleted: false,
      decision: undefined,
      previousStepId: fromStepId // This is a forward move
    };

    const newDecisionLog = [...(todo.decisionLog || [])];
    if (decision) {
        newDecisionLog.push({
            stepId: fromStepId,
            decision: decision,
            timestamp: Date.now()
        });
    }

    updateTodo({
      ...todo,
      currentStepId: targetStepId,
      history: [...todo.history, fromStepId],
      stepStates: finalStepStates,
      isCompleted: false,
      completedAt: undefined,
      decisionLog: newDecisionLog
    });
  };

  const handleResetPoints = () => {
    if (!currentStep) return;
    const currentState = todo.stepStates[currentStep.id] || { stepId: currentStep.id, isCompleted: false, pointsCompleted: {} };
    updateTodo({
      ...todo,
      stepStates: {
        ...todo.stepStates,
        [currentStep.id]: {
          ...currentState,
          pointsCompleted: {}
        }
      }
    });
  };

  const handleArchive = async (finalStepStates?: Record<string, TodoStepState>, lastStepId?: string) => {
      if (!todo) return;
      
      let accuracy: number | undefined;
      const endTime = Date.now();
      const durationMs = endTime - todo.createdAt;

      // Prepare final todo state for archiving
      const finalTodo = {
        ...todo,
        stepStates: finalStepStates || todo.stepStates,
        isCompleted: true,
        completedAt: endTime,
        history: lastStepId ? [...todo.history, lastStepId] : todo.history
      };

      // Calculate accuracy
      const originalFlow = flows.find(f => f.id === todo.flowId);
      if (originalFlow) {
         const executedFlow = { ...originalFlow, steps: todo.steps };
         accuracy = calculateAccuracy(originalFlow, executedFlow);
         
         // Analytics
         const decisions: Record<string, 'yes' | 'no'> = {};
         if (todo.decisionLog) {
             todo.decisionLog.forEach(log => {
                 decisions[log.stepId] = log.decision;
             });
         }

         const event = AnalyticsService.createEvent('FLOW_COMPLETE', originalFlow, {
             userLanguage: navigator.language,
             durationMs: durationMs,
             decisions: decisions,
             accuracyScore: accuracy,
         });
         AnalyticsService.logEvent(event);
      }

      setCompletedFlowId(todo.flowId);
      await archiveTodo(finalTodo, accuracy);
      setShowSummary(true);
  };

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const restartTodo = () => {
     if (confirm("Restart this task?")) {
        const firstStep = todo.steps[0];
        updateTodo({
            ...todo,
            currentStepId: firstStep.id,
            history: [],
            stepStates: {},
            isCompleted: false
        });
     }
  };

  const updateStepInTodo = (stepId: string, updates: Partial<Step>) => {
    if (!todo) return;
    const newSteps = todo.steps.map(s => s.id === stepId ? { ...s, ...updates } : s);
    updateTodo({ ...todo, steps: newSteps });
  };

  const addPointToStep = (stepId: string, index?: number) => {
    if (!todo) return;
    const newPoint: Point = { id: uuidv4(), text: '' };
    const newSteps = todo.steps.map(s => {
      if (s.id === stepId) {
        const newPoints = [...s.points];
        if (typeof index === 'number') {
          newPoints.splice(index, 0, newPoint);
        } else {
          newPoints.push(newPoint);
        }
        return { ...s, points: newPoints };
      }
      return s;
    });
    updateTodo({ ...todo, steps: newSteps });
    setFocusedPointId(newPoint.id);
  };

  const deletePointFromStep = (stepId: string, pointId: string) => {
    if (!todo) return;
    const newSteps = todo.steps.map(s => {
      if (s.id === stepId) {
        return { ...s, points: s.points.filter(p => p.id !== pointId) };
      }
      return s;
    });
    updateTodo({ ...todo, steps: newSteps });
  };

  const updatePointInStep = (stepId: string, pointId: string, text: string) => {
    if (!todo) return;
    const newSteps = todo.steps.map(s => {
      if (s.id === stepId) {
        return { ...s, points: s.points.map(p => p.id === pointId ? { ...p, text } : p) };
      }
      return s;
    });
    updateTodo({ ...todo, steps: newSteps });
  };

  const toggleStepCompletionInList = (stepId: string) => {
    if (!todo) return;
    const currentState = todo.stepStates[stepId] || { stepId, isCompleted: false, pointsCompleted: {} };
    const isCompleted = !currentState.isCompleted;
    
    // If marking as completed, mark all points as completed
    // If marking as incomplete, mark all points as incomplete
    const step = todo.steps.find(s => s.id === stepId);
    let newPointsCompleted = currentState.pointsCompleted;

    if (step?.type === 'task' && step.points.length > 0) {
        const allPointsMap: Record<string, boolean> = {};
        if (isCompleted) {
            step.points.forEach(p => {
                allPointsMap[p.id] = true;
            });
        } else {
            // If incomplete, we can either keep them as is or uncheck all.
            // "if you mark a step as completed, all points are marked as completed and vice versa"
            // "vice versa" implies unchecking step unchecks all points.
            step.points.forEach(p => {
                allPointsMap[p.id] = false;
            });
        }
        newPointsCompleted = allPointsMap;
    }

    const newStepStates = {
      ...todo.stepStates,
      [stepId]: {
        ...currentState,
        isCompleted,
        pointsCompleted: newPointsCompleted
      }
    };

    updateTodo({ ...todo, stepStates: newStepStates });
  };

  const addStepToTodo = (index?: number) => {
    if (!todo) return;
    const newStep: Step = {
      id: uuidv4(),
      type: 'task',
      title: '',
      points: []
    };
    
    const newSteps = [...todo.steps];
    if (typeof index === 'number') {
      newSteps.splice(index, 0, newStep);
    } else {
      const endStepIndex = newSteps.findIndex(s => s.type === 'end');
      if (endStepIndex !== -1) {
        newSteps.splice(endStepIndex, 0, newStep);
      } else {
        newSteps.push(newStep);
      }
    }
    
    updateTodo({ ...todo, steps: newSteps });
    setFocusedStepId(newStep.id);
  };

  const deleteStepFromTodo = (stepId: string) => {
    if (!todo) return;
    // Don't delete if it's the only step (excluding begin/end) or if it's begin/end
    const visibleSteps = todo.steps.filter(s => s.type !== 'begin' && s.type !== 'end');
    if (visibleSteps.length <= 1) return;
    
    const stepToDelete = todo.steps.find(s => s.id === stepId);
    if (!stepToDelete || stepToDelete.type === 'begin' || stepToDelete.type === 'end') return;

    const newSteps = todo.steps.filter(s => s.id !== stepId);
    
    // If we are deleting the current step, we need to move to another one
    let newCurrentStepId = todo.currentStepId;
    if (todo.currentStepId === stepId) {
      const index = todo.steps.findIndex(s => s.id === stepId);
      if (index < todo.steps.length - 1) {
        newCurrentStepId = todo.steps[index + 1].id;
      } else if (index > 0) {
        newCurrentStepId = todo.steps[index - 1].id;
      } else {
        newCurrentStepId = null;
      }
    }

    updateTodo({ 
      ...todo, 
      steps: newSteps,
      currentStepId: newCurrentStepId
    });
  };

  // Render Focus View
  const renderFocusView = () => {
    if (showSummary) {
      const flowId = completedFlowId || todo?.flowId;
      if (!flowId) return <div className="p-8 text-center">Error: No flow ID</div>;

      const flowHistory = history.filter(h => h.flowId === flowId && h.status === 'completed');
      const sortedHistory = [...flowHistory].sort((a, b) => b.completedAt - a.completedAt);
      const lastEntry = sortedHistory[0];

      if (!lastEntry) {
        return (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
             <p className="text-slate-500">Loading summary...</p>
          </div>
        );
      }

      const durationMs = lastEntry.completedAt - lastEntry.startedAt;
      const totalRuns = sortedHistory.length;
      const totalDuration = sortedHistory.reduce((acc, h) => acc + (h.completedAt - h.startedAt), 0);
      const avgDurationMs = totalDuration / totalRuns;
      
      let changesCount = 0;
      if (lastEntry.modifications) {
        changesCount += (lastEntry.modifications.addedPoints?.length || 0);
        changesCount += (lastEntry.modifications.modifiedStepTitles?.length || 0);
        changesCount += (lastEntry.modifications.customNotes?.length || 0);
      }

      return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-2xl font-bold text-ink mb-2">All Done!</h2>
          <p className="text-slate-500 mb-8">You have completed this flow.</p>
          
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8">
             <div className="bg-bg p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Duration</div>
                <div className="text-xl font-black text-ink">{formatDuration(durationMs)}</div>
             </div>
             <div className="bg-bg p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Avg Duration</div>
                <div className="text-xl font-black text-ink">{formatDuration(avgDurationMs)}</div>
             </div>
             <div className="bg-bg p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Run Count</div>
                <div className="text-xl font-black text-ink">#{totalRuns}</div>
             </div>
             <div className="bg-bg p-4 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm transition-colors">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Changes</div>
                <div className="text-xl font-black text-ink">{changesCount}</div>
             </div>
          </div>

          <button 
            onClick={onBack}
            className="w-full max-w-xs py-4 bg-ink text-bg rounded-xl font-bold text-lg hover:opacity-90 transition-all active:scale-[0.98]"
          >
            OK
          </button>
        </div>
      );
    }

    if (!todo) return null;

    if (todo.isCompleted && !showSummary) {
       // Fallback if completed but summary not shown (e.g. re-opening completed todo)
       // Though typically we archive and leave.
       return (
        <div className="flex flex-col items-center justify-center h-full p-8 text-center">
           <h2 className="text-xl font-bold text-slate-900">Completed</h2>
           <button onClick={onBack} className="mt-4 px-6 py-2 bg-slate-900 text-white rounded-lg">Back</button>
        </div>
       )
    }

    if (!currentStep) return <div>Error: Step not found</div>;

    const stepState = todo.stepStates[currentStep.id] || { pointsCompleted: {} };
    const allPointsCompleted = currentStep.points.every(p => stepState.pointsCompleted[p.id]);

    return (
      <div className="flex flex-col h-full p-3 max-w-md mx-auto w-full gap-2">
        {/* Header Row (Navigation + Title) */}
        <div className="flex items-stretch gap-2 min-h-[4rem]">
          {/* Back Button Container */}
          <motion.div 
            key={`nav-back-${currentStep.id}`}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-bg rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 w-14 flex-shrink-0 flex items-center justify-center transition-colors"
          >
             {todo.history.length > 0 ? (
                (() => {
                    const previousStepId = todo.history[todo.history.length - 1];
                    const previousStep = todo.steps.find(s => s.id === previousStepId);
                    
                    if (previousStep?.type === 'begin') {
                        return null;
                    }

                    return (
                      <button
                          onClick={handleBack}
                          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                          title="Back"
                      >
                          <ArrowLeft size={20} />
                      </button>
                    );
                })()
             ) : null}
          </motion.div>

          {/* Title Container */}
          <motion.div 
            key={`title-${currentStep.id}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-bg rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-3 flex-1 flex items-center justify-center transition-colors"
          >
             <AutoResizeTextarea
               value={currentStep.title}
               onChange={(e) => updateStepInTodo(currentStep.id, { title: e.target.value })}
               className="text-lg font-bold text-ink leading-tight w-full text-center resize-none overflow-hidden bg-transparent"
               placeholder="Step Title"
             />
          </motion.div>

          {/* Refresh Button Container */}
          <motion.div 
            key={`nav-refresh-${currentStep.id}`}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-bg rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 w-14 flex-shrink-0 flex items-center justify-center transition-colors"
          >
             {currentStep.type === 'task' && currentStep.points.length > 0 && (
               <button 
                 onClick={handleResetPoints}
                 className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
                 title="Reset points"
               >
                 <RefreshCw size={18} />
               </button>
             )}
          </motion.div>
        </div>

        {/* Content Container (Points) */}
        {currentStep.type === 'task' && (
          <motion.div 
            key={`content-${currentStep.id}`}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-bg rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 p-4 flex-1 overflow-y-auto transition-colors"
          >
             <div className="space-y-1">
               {currentStep.points
                 .filter(point => !stepState.pointsCompleted[point.id])
                 .map((point) => {
                  const isChecked = stepState.pointsCompleted[point.id];
                  const pIdx = currentStep.points.findIndex(p => p.id === point.id);
                  return (
                    <div 
                      key={point.id}
                      className={cn(
                        "flex items-start gap-2 p-1.5 rounded-xl transition-all group/point",
                        isChecked ? "bg-emerald-50 text-emerald-900" : "bg-slate-50 hover:bg-slate-100"
                      )}
                    >
                      <div 
                        onClick={() => handlePointToggle(currentStep.id, point.id)}
                        className={cn(
                          "mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors flex-shrink-0 cursor-pointer",
                          isChecked ? "bg-emerald-500 border-emerald-500" : "border-slate-300 hover:border-slate-400"
                        )}
                      >
                        {isChecked && <Check size={10} className="text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <AutoResizeTextarea
                          value={point.text}
                          autoFocus={focusedPointId === point.id}
                          focusTrigger={focusTrigger}
                          onChange={(e) => updatePointInStep(currentStep.id, point.id, e.target.value)}
                          onBlur={() => {
                            if (point.text.trim() === '') deletePointFromStep(currentStep.id, point.id);
                            if (focusedPointId === point.id) setFocusedPointId(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (point.text.trim() === '') {
                                deletePointFromStep(currentStep.id, point.id);
                              } else {
                                addPointToStep(currentStep.id, pIdx + 1);
                                setFocusTrigger(prev => prev + 1);
                              }
                            } else if (e.key === 'Backspace' && point.text === '' && !e.repeat) {
                              e.preventDefault();
                              deletePointFromStep(currentStep.id, point.id);
                            }
                          }}
                          className={cn("text-sm leading-snug w-full", isChecked && "line-through opacity-50")}
                        />
                      </div>
                      <button 
                        onClick={() => deletePointFromStep(currentStep.id, point.id)}
                        className="opacity-0 group-hover/point:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-opacity"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  );
                })}
                
                <button 
                  onClick={() => addPointToStep(currentStep.id)}
                  className="w-full py-2 flex items-center justify-center gap-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl border-2 border-dashed border-transparent hover:border-slate-200 transition-all group/add"
                >
                  <Plus size={16} className="group-hover/add:scale-110 transition-transform" />
                  <span className="text-xs font-medium">Add Point</span>
                </button>
             </div>
          </motion.div>
        )}

        {/* Footer Container (Actions) */}
        <motion.div 
          key={`footer-${currentStep.id}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-sm border border-slate-100 p-4 flex-shrink-0"
        >
           {currentStep.type === 'task' ? (
             <button
               onClick={() => completeStep()}
               className="w-full h-12 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-slate-800 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
             >
               <ArrowRight size={24} />
             </button>
           ) : (
             <div className="grid grid-cols-2 gap-4">
               <button
                 onClick={() => completeStep('no')}
                 className="h-12 bg-red-100 text-red-700 rounded-2xl font-bold text-lg hover:bg-red-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
               >
                 <ThumbsDown size={24} />
               </button>
               <button
                 onClick={() => completeStep('yes')}
                 className="h-12 bg-emerald-100 text-emerald-700 rounded-2xl font-bold text-lg hover:bg-emerald-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
               >
                 <ThumbsUp size={24} />
               </button>
             </div>
           )}
        </motion.div>
      </div>
    );
  };

  // Render List View
  const renderListView = () => {
    const visibleSteps = todo.steps.filter(s => s.type !== 'begin' && s.type !== 'end');

    return (
      <div className="p-4 space-y-4 pb-32">
        {visibleSteps.map((step, index) => {
          const isCurrent = step.id === todo.currentStepId;
          const state = todo.stepStates[step.id];
          const isCompleted = state?.isCompleted;
          const isAsk = step.type === 'ask';
          
          // Calculate targets for ASK steps
          let yesTarget = "NEXT";
          let noTarget = "NEXT";
          
          if (isAsk) {
            const nextStepIndex = index + 1;
            const findStepIndex = (id: string | null | undefined) => {
              if (!id) return null;
              const idx = visibleSteps.findIndex(s => s.id === id);
              if (idx !== -1) return (idx + 1).toString();
              
              // Check if it's the end step
              const fullStep = todo.steps.find(s => s.id === id);
              if (fullStep?.type === 'end') return "END";
              
              return null;
            };

            if (step.areAnswersSwapped) {
              const altIdx = findStepIndex(step.alternativeTargetId);
              yesTarget = altIdx || "NEXT";
              noTarget = "NEXT";
            } else {
              yesTarget = "NEXT";
              const altIdx = findStepIndex(step.alternativeTargetId);
              noTarget = altIdx || "NEXT";
            }
          }

          return (
            <div 
              key={step.id} 
              id={`step-${step.id}`}
              className={cn(
                "p-4 rounded-xl border transition-all group",
                isAsk ? "bg-amber-50 border-amber-200" : "bg-white border-slate-200",
                isCurrent ? "border-slate-900 shadow-md ring-1 ring-slate-900" : "",
                isCompleted ? "bg-slate-50 opacity-80" : ""
              )}
            >
              <div className="flex items-start gap-3">
                <div 
                  onClick={() => !isAsk && toggleStepCompletionInList(step.id)}
                  className={cn(
                    "mt-1 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors",
                    isCompleted ? "bg-emerald-600 border-emerald-600 text-white cursor-pointer" : 
                    isCurrent ? "bg-slate-900 border-slate-900 text-white cursor-pointer" : 
                    isAsk ? "border-amber-500 text-amber-700 bg-amber-100 cursor-default" :
                    "border-slate-400 text-slate-600 hover:border-slate-900 hover:text-slate-900 cursor-pointer"
                  )}
                >
                  {isCompleted ? <Check size={14} /> : <span className="text-xs font-bold">{index + 1}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <AutoResizeTextarea
                      value={step.title}
                      autoFocus={focusedStepId === step.id}
                      focusTrigger={focusTrigger}
                      onChange={(e) => updateStepInTodo(step.id, { title: e.target.value })}
                      onBlur={() => {
                        if (step.title.trim() === '') {
                          deleteStepFromTodo(step.id);
                        }
                        if (focusedStepId === step.id) setFocusedStepId(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const actualIndex = todo.steps.findIndex(s => s.id === step.id);
                          addStepToTodo(actualIndex + 1);
                          setFocusTrigger(prev => prev + 1);
                        } else if (e.key === 'Backspace' && step.title === '' && !e.repeat) {
                          e.preventDefault();
                          deleteStepFromTodo(step.id);
                        }
                      }}
                      placeholder={isAsk ? "Question..." : "Step title..."}
                      className={cn("font-bold text-lg w-full", isCompleted && "line-through text-slate-400")}
                    />
                  </div>
                  
                  {/* ASK Step Routing Info */}
                  {isAsk && (
                    <div className="mt-2 flex gap-4">
                      {(() => {
                        const isSwapped = !!step.areAnswersSwapped;
                        
                        const checkLoop = (decision: 'yes' | 'no') => {
                          const targetId = getNextStepId(step, decision);
                          if (!targetId) return false;
                          const currentIndex = todo.steps.findIndex(s => s.id === step.id);
                          const targetIndex = todo.steps.findIndex(s => s.id === targetId);
                          return targetIndex !== -1 && targetIndex <= currentIndex;
                        };

                        const isYesLoop = checkLoop('yes');
                        const isNoLoop = checkLoop('no');

                        const handleDecision = (decision: 'yes' | 'no') => {
                          const isLoop = checkLoop(decision);
                          if (isLoop) return; // Blocked

                          const currentState = todo.stepStates[step.id] || { stepId: step.id, isCompleted: false, pointsCompleted: {} };
                          
                          // If already completed with this decision, maybe toggle off? 
                          // But the request says "determinowałoby ścieżkę", so let's just set it.
                          const isCurrentlySelected = state?.isCompleted && state?.decision === decision;
                          
                          const newStepStates = {
                            ...todo.stepStates,
                            [step.id]: {
                              ...currentState,
                              isCompleted: !isCurrentlySelected,
                              decision: isCurrentlySelected ? undefined : decision,
                            }
                          };

                          updateTodo({ ...todo, stepStates: newStepStates });
                        };

                        return (
                          <>
                            <button 
                              onClick={() => handleDecision('yes')}
                              disabled={isYesLoop}
                              className={cn(
                                "flex items-center gap-1.5 px-2 py-1 border rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                                state?.isCompleted && state?.decision === 'yes' 
                                  ? "bg-emerald-500 border-emerald-600 text-white shadow-sm" 
                                  : "bg-white/50 border-amber-200 text-amber-700 hover:bg-emerald-50 hover:border-emerald-300",
                                isYesLoop && "opacity-30 cursor-not-allowed grayscale"
                              )}
                              title={isYesLoop ? "Loop detected - must be decided in Focus mode" : "Select YES"}
                            >
                              <ThumbsUp size={10} className={cn(state?.isCompleted && state?.decision === 'yes' ? "text-white" : "text-emerald-500")} />
                              YES: <span className={cn(state?.isCompleted && state?.decision === 'yes' ? "text-emerald-100" : "text-slate-900")}>{yesTarget}</span>
                            </button>

                            <button 
                              onClick={() => handleDecision('no')}
                              disabled={isNoLoop}
                              className={cn(
                                "flex items-center gap-1.5 px-2 py-1 border rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all",
                                state?.isCompleted && state?.decision === 'no' 
                                  ? "bg-rose-500 border-rose-600 text-white shadow-sm" 
                                  : "bg-white/50 border-amber-200 text-amber-700 hover:bg-rose-50 hover:border-rose-300",
                                isNoLoop && "opacity-30 cursor-not-allowed grayscale"
                              )}
                              title={isNoLoop ? "Loop detected - must be decided in Focus mode" : "Select NO"}
                            >
                              <ThumbsDown size={10} className={cn(state?.isCompleted && state?.decision === 'no' ? "text-white" : "text-rose-500")} />
                              NO: <span className={cn(state?.isCompleted && state?.decision === 'no' ? "text-rose-100" : "text-slate-900")}>{noTarget}</span>
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  )}

                  {/* Points in List View (Only for Task) */}
                  {!isAsk && (
                    <div className="mt-2 space-y-2 pl-6 border-l-2 border-slate-100 ml-2">
                      {step.points.map((p, pIdx) => {
                        const pChecked = state?.pointsCompleted?.[p.id];
                        return (
                          <div key={p.id} className="flex items-center gap-2 text-sm text-slate-600 group/point">
                            <div 
                              onClick={() => handlePointToggle(step.id, p.id)}
                              className={cn(
                                "w-4 h-4 rounded-full border flex items-center justify-center cursor-pointer transition-colors",
                                pChecked ? "bg-slate-400 border-slate-400" : "border-slate-300 hover:border-slate-500"
                              )}
                            >
                              {pChecked && <Check size={10} className="text-white" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <AutoResizeTextarea
                                value={p.text}
                                autoFocus={focusedPointId === p.id}
                                focusTrigger={focusTrigger}
                                onChange={(e) => updatePointInStep(step.id, p.id, e.target.value)}
                                onBlur={() => {
                                  if (p.text.trim() === '') deletePointFromStep(step.id, p.id);
                                  if (focusedPointId === p.id) setFocusedPointId(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    if (p.text.trim() === '') {
                                      deletePointFromStep(step.id, p.id);
                                    } else {
                                      addPointToStep(step.id, pIdx + 1);
                                      setFocusTrigger(prev => prev + 1);
                                    }
                                  } else if (e.key === 'Backspace' && p.text === '' && !e.repeat) {
                                    e.preventDefault();
                                    deletePointFromStep(step.id, p.id);
                                  }
                                }}
                                className={cn("w-full", pChecked && "line-through opacity-50")}
                              />
                            </div>
                            <button 
                              onClick={() => deletePointFromStep(step.id, p.id)}
                              className="opacity-0 group-hover/point:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                      <button 
                        onClick={() => addPointToStep(step.id)}
                        className="w-full py-2 flex items-center justify-center gap-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg border border-dashed border-slate-200 hover:border-slate-300 transition-all mt-2"
                      >
                        <Plus size={14} />
                        <span className="text-xs font-medium">Add Point</span>
                      </button>
                    </div>
                  )}

                  {/* Decision Result */}
                  {isAsk && isCompleted && state?.decision && (
                    <div className="mt-2 inline-block px-2 py-0.5 bg-amber-200 rounded text-[10px] font-black uppercase text-amber-900">
                      Chosen: {state.decision}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        <button 
          onClick={addStepToTodo}
          className="w-full py-4 flex items-center justify-center gap-2 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl border-2 border-dashed border-slate-200 hover:border-slate-300 transition-all group/add-step"
        >
          <Plus size={20} className="group-hover/add-step:scale-110 transition-transform" />
          <span className="font-bold">Add Step</span>
        </button>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-4 flex items-center justify-between z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 hover:bg-slate-100 rounded-full">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="font-bold text-slate-900 leading-none">
              {todo?.flowName || flows.find(f => f.id === completedFlowId)?.name || "Task Completed"}
            </h1>
          </div>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-xl w-44 relative overflow-hidden">
          <button
            onClick={() => setViewMode('focus')}
            className={cn(
              "flex-1 py-2 text-[10px] font-black uppercase tracking-widest z-10 transition-colors flex items-center justify-center gap-2",
              viewMode === 'focus' ? "text-white" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <Scan size={14} />
            <span>FOCUS</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              "flex-1 py-2 text-[10px] font-black uppercase tracking-widest z-10 transition-colors flex items-center justify-center gap-2",
              viewMode === 'list' ? "text-white" : "text-slate-400 hover:text-slate-600"
            )}
          >
            <List size={14} />
            <span>LIST</span>
          </button>
          
          {/* Active indicator */}
          <motion.div
            className="absolute inset-y-1 bg-slate-900 rounded-lg shadow-sm"
            initial={false}
            animate={{
              left: viewMode === 'focus' ? '4px' : 'calc(50% + 0px)',
              right: viewMode === 'focus' ? 'calc(50% + 0px)' : '4px',
            }}
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {viewMode === 'focus' || !todo ? renderFocusView() : renderListView()}
      </div>
    </div>
  );
};
