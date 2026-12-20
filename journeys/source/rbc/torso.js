import { bodyMap as createBody } from '../shared/anatomy.js'
import pieces from './torso.json'
export { creditNotice } from '../shared/anatomy.js'
export { marrow } from '../shared/marrow.js'
export const bodyMap = (parent) => createBody(parent, pieces)
