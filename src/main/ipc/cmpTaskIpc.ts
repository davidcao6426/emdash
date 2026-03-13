import { ipcMain } from 'electron';
import { cmpTaskPickupService } from '../services/CmpTaskPickupService';

export function registerCmpTaskIpc(): void {
  ipcMain.handle(
    'cmp:pickupTask',
    async (
      _event,
      args: Parameters<typeof cmpTaskPickupService.pickupTask>[0]
    ) => {
      try {
        const result = await cmpTaskPickupService.pickupTask(args);
        return { success: true, bootstrap: result.bootstrap };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    }
  );
}
