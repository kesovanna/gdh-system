'use server'

import { prisma } from '@/lib/prisma';
import { WorkflowStatus, ActionType } from '@prisma/client';
import { revalidatePath } from 'next/cache';

/**
 * Atomicly processes a document approval/rejection.
 * 1. Updates the reviewer's approval status.
 * 2. Logs the action to the audit history.
 * 3. Evaluates and updates the overall document status.
 */
export async function processWorkflowAction(
  documentId: string,
  reviewerId: string,
  decision: 'APPROVED' | 'REJECTED',
  comments: string = ''
) {
  try {
    await prisma.$transaction(async (tx) => {
      // 1. Update the specific reviewer's assignment
      const approval = await tx.workflowApproval.updateMany({
        where: { 
          documentId,
          reviewerId,
          status: WorkflowStatus.PENDING_REVIEW 
        },
        data: {
          status: decision === 'APPROVED' ? WorkflowStatus.APPROVED : WorkflowStatus.REJECTED,
          comments,
          reviewedAt: new Date(),
        },
      });

      if (approval.count === 0) {
        throw new Error("No pending approval found for this reviewer and document.");
      }

      // 2. Write to the Audit Log (WorkflowHistory)
      await tx.workflowHistory.create({
        data: {
          documentId,
          actorId: reviewerId,
          action: decision === 'APPROVED' ? ActionType.APPROVED : ActionType.REJECTED,
          notes: comments,
        },
      });

      // 3. Conditional State Evaluation
      if (decision === 'REJECTED') {
        // Immediate overall rejection if any reviewer rejects
        await tx.document.update({
          where: { id: documentId },
          data: { status: WorkflowStatus.REJECTED },
        });
      } else {
        // Check if any other reviewers are still pending
        const pendingCount = await tx.workflowApproval.count({
          where: { 
            documentId, 
            status: WorkflowStatus.PENDING_REVIEW 
          },
        });

        // If everyone has approved, mark document as APPROVED
        if (pendingCount === 0) {
          await tx.document.update({
            where: { id: documentId },
            data: { status: WorkflowStatus.APPROVED },
          });
        }
      }
    });

    // Refresh relevant paths
    revalidatePath('/admin-workflow');
    revalidatePath('/dashboard/workflow');
    
    return { success: true, message: `Document successfully ${decision.toLowerCase()}.` };

  } catch (error: any) {
    console.error("Workflow Action Error:", error);
    return { success: false, message: error.message || "Failed to process workflow action." };
  }
}
