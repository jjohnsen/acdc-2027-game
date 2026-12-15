import assert from 'node:assert/strict'
import { test } from 'node:test'
import { player as hooks, startPosition } from '../../src/modules/main/player.ts'
import { loadProgress } from '../../src/modules/main/player-progress.ts'
import { playerSprites } from '../../src/modules/main/sprites.ts'
import { loadMap } from '../helpers/maps.mjs'
import { createWorld } from '../helpers/player.mjs'

test('login sets the role, team and label of each account', async () => {
    for (const [id, role, teamId] of [
        ['admin', 'organizer', ''],
        ['judge', 'judge', ''],
        ['lead', 'team-lead', 'pikachu'],
        ['player', 'participant', 'pikachu']
    ]) {
        const player = createWorld().player(id)
        await hooks.onAuthSuccess(player)
        assert.deepEqual([player.role(), player.teamId()], [role, teamId])
        hooks.onJoinMap(player, { id: 'pallet-town' })
        const label = player.components[1]
        assert.equal(label.value, teamId ? '{teamName}' : '{role}')
        assert.equal(label.style.fill, player.teamColor() || '#aaddff')
    }
})

test('Oak greets players without a starter in his lab, with his portrait', () => {
    const player = createWorld().player()
    hooks.onJoinMap(player, { id: 'oaks-lab' })
    const [greeting] = player.dialogue
    assert.equal(greeting.speaker, 'Professor Oak')
    assert.ok(greeting.face)
})

test('login takes the starter from storage, not from the restored player', async () => {
    const player = createWorld().player()
    player.starter.set('Squirtle')
    await hooks.onAuthSuccess(player)
    assert.equal(player.starter(), '')
    assert.equal((await loadProgress(player)).starter, '')
})

test('the login position matches the start point in Pallet Town', async () => {
    const { x, y } = (await loadMap('pallet-town')).positions.start
    assert.deepEqual(startPosition, { x, y })
})

test('the sprite action goes through all sprites and starts over', async () => {
    const player = createWorld().player()
    player.setGraphic('unknown')
    for (const graphic of [...playerSprites, playerSprites[0]]) {
        await hooks.onInput(player, { action: 'cycle-sprite' })
        assert.deepEqual(player.graphics(), [graphic])
    }
})
