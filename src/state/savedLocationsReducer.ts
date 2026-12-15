// src/state/savedLocationsReducer.ts
import type { SavedLocation, SavedLocationsAction
    
} from '../types/savedLocation';
import type { Unit } from '../types/UOM';

export function getSavedLocationKey(id: string, units: Unit): string {
  return `${id}:${units}`;
}

// Pure reducer managing saved locations and per-item fetch lifecycle
export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'HYDRATE':
      return action.items;

    case 'ADD': {
      const targetKey = getSavedLocationKey(action.location.id, action.location.units);
      const exists = state.some(
        (item) => getSavedLocationKey(item.id, item.units) === targetKey,
      );
      if (exists) {
        return state;
      }

      const newItem: SavedLocation = {
        ...action.location,
        status: action.location.weather ? 'success' : 'idle',
      };
      return [...state, newItem];
    }

    case 'REMOVE': {
      const targetKey = getSavedLocationKey(action.id, action.units);
      return state.filter(
        (item) => getSavedLocationKey(item.id, item.units) !== targetKey,
      );
    }

    case 'REFETCH_START': {
      const targetKey = getSavedLocationKey(action.id, action.units);
      return state.map((item) =>
        getSavedLocationKey(item.id, item.units) === targetKey
          ? { ...item, status: 'loading', error: undefined }
          : item,
      );
    }

    case 'REFETCH_SUCCESS': {
      const targetKey = getSavedLocationKey(action.id, action.units);
      return state.map((item) =>
        getSavedLocationKey(item.id, item.units) === targetKey
          ? {
              ...item,
              status: 'success',
              weather: action.weather,
              error: undefined,
            }
          : item,
      );
    }

    case 'REFETCH_ERROR': {
      const targetKey = getSavedLocationKey(action.id, action.units);
      return state.map((item) =>
        getSavedLocationKey(item.id, item.units) === targetKey
          ? {
              ...item,
              status: 'error',
              error: action.error,
            }
          : item,
      );
    }

    default:
      return state;
  }
}
