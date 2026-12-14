import { Inspect, TiledNpc, Warp } from '../event'

export const viridianCity = {
    id: 'viridian-city',
    events: [
        ...[22, 23, 24, 25].map(x =>
            Warp('Route1Exit' + x, 'pallet-town', { x: 274, y: 34 })),

        Inspect('ViridianSign', "VIRIDIAN CITY\nSouth • Route 1 to Pallet Town"),
        Inspect('GymSign', "VIRIDIAN GYM\nClosed until the leader approves the last pull request."),
        Inspect('NorthTips', "TRAINER TIPS\nThe northern road leads to Route 2. The trail is closed today."),
        Inspect('SouthTips', "TRAINER TIPS\nHead south for Route 1 and Professor Oak's lab in Pallet Town."),
        Inspect('HouseDoor', "A handwritten note reads: Working from home. Please knock after the demo."),
        Inspect('GymDoor', "The Gym door is locked."),
        Inspect('SchoolDoor', "TRAINER SCHOOL\nToday's lesson: Save before you experiment."),
        Warp('MartDoor', 'viridian-city-mart', { x: 66, y: 98 }),
        Inspect('CenterDoor', "POKÉMON CENTER\nOur healing machine is restarting. Please wait outside."),

        TiledNpc('CityGuide', 'female', 'City Guide',
            "Welcome to Viridian City! The school is just south of here. The Gym is on the hill northeast of town."),
        TiledNpc('Gardener', 'jaj', 'Gardener',
            "I automated the sprinklers. That pond used to be a flower bed.")
    ]
}
