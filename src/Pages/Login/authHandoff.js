const destinations = new Map([
  ["ops", "https://ops.crossworldcreative.com/sso/start"],
  ["squash", "https://squash.crossworldcreative.com/dashboard"],
]);

export function getContinueDestination(app) {
  return destinations.get(app);
}
