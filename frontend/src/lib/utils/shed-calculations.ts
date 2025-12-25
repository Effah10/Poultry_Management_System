import { LivestockAssignment, DeathRecord, TransferRecord } from '../../types/livestock-assignment';

export interface ShedLivestockCounts {
  currentLivestock: number;
  deadCount: number;
  transferredOut: number;
  transferredIn: number;
  availableCapacity: number;
}

export function calculateShedLivestockCounts(
  shedId: string,
  assignments: LivestockAssignment[],
  deathRecords: DeathRecord[],
  transferRecords: TransferRecord[],
  totalCapacity: number
): ShedLivestockCounts {
  // Get all livestock assigned to this shed
  const shedAssignments = assignments.filter(assignment => assignment.shedId === shedId);
  const assignedLivestock = shedAssignments.length;

  // Count deaths in this shed
  const shedDeaths = deathRecords.filter(death => death.shedId === shedId);
  const deadCount = shedDeaths.length;

  // Count transfers out of this shed
  const transfersOut = transferRecords.filter(transfer => transfer.fromShedId === shedId);
  const transferredOut = transfersOut.length;

  // Count transfers into this shed
  const transfersIn = transferRecords.filter(transfer => transfer.toShedId === shedId);
  const transferredIn = transfersIn.length;

  // Calculate current livestock: assigned - deaths - transfers out + transfers in
  const currentLivestock = Math.max(0, assignedLivestock - deadCount - transferredOut + transferredIn);

  // Calculate available capacity
  const availableCapacity = Math.max(0, totalCapacity - currentLivestock);

  return {
    currentLivestock,
    deadCount,
    transferredOut,
    transferredIn,
    availableCapacity
  };
}

export function getShedSummaryCounts(
  sheds: any[],
  assignments: LivestockAssignment[],
  deathRecords: DeathRecord[],
  transferRecords: TransferRecord[]
) {
  return sheds.map(shed => {
    const counts = calculateShedLivestockCounts(
      shed.id,
      assignments,
      deathRecords,
      transferRecords,
      shed.capacity
    );

    return {
      ...shed,
      currentLivestock: counts.currentLivestock,
      deadCount: counts.deadCount,
      transferredOut: counts.transferredOut,
      transferredIn: counts.transferredIn,
      availableCapacity: counts.availableCapacity
    };
  });
}
