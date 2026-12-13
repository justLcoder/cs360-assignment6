const MS_PER_HOUR = 3600000;

export function elapsedHoursBetween(startText, endText) {
  const startDate = new Date(startText);
  const endDate = new Date(endText);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    return Number.NaN;
  }

  return (endDate.getTime() - startDate.getTime()) / MS_PER_HOUR;
}
