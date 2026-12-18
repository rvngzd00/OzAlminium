import { submit } from '../../../lib/submissions'
export function POST(req) {
  return submit(req, false)
}
