import { Npc } from '../event'
import { palletTown } from './pallet-town'
import { viridianCity } from './viridian-city'
import { viridianCityMart } from './viridian-city-mart'
import { oaksLab } from './oaks-lab'

export const maps = [
    palletTown,
    viridianCity,
    viridianCityMart,
    oaksLab,
    {
        id: 'simplemap',
        events: [{
            id: 'npc',
            x: 300,
            y: 400,
            event: Npc()
        }]
    }
]
