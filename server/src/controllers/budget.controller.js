import * as model from '../models/budget.model.js'

export function items(req, res) {
  res.json(model.listItems(req.home.id))
}
