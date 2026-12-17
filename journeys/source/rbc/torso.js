import { bodyMap as createBody } from '../shared/anatomy.js'
import pieces from './torso.json'
export { marrow, creditNotice } from '../shared/anatomy.js'
export const bodyMap = (parent) => createBody(parent, pieces)
