/*
 * Sample data for the Monitor List portfolio demo.
 * Every name, serial number and note here is made up. Nothing is loaded from a database.
 * Dates are generated relative to "today", so the demo always has some overdue
 * and due-soon devices no matter when it is viewed.
 */
(function () {
  function pad(n) {
    return String(n).padStart(2, "0");
  }

  function dayOffset(days, hour, minute) {
    const d = new Date();
    d.setHours(hour, minute, 0, 0);
    d.setDate(d.getDate() + days);
    return d;
  }

  function fmtDate(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function fmtDateTime(d) {
    return `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  const SUPERVISORS = ["R. Thibodeau", "K. Marchand", "D. Okafor"];

  const EMPLOYEES = [
    "Avery Collins", "Brandon Pike", "Caleb MacIsaac", "Dana Whitford", "Ethan Boudreau",
    "Faith Morrison", "Gavin Leblanc", "Hannah Sutherland", "Isaac Forde", "Jenna Rafuse",
    "Kyle Matheson", "Liam Gallant", "Maya Cormier", "Nolan Fraser", "Owen Pothier",
    "Paige Hiltz", "Quinn Arsenault", "Riley Dauphinee", "Sam Kowalczyk", "Tara Nickerson",
    "Tyler Muise", "Victor Amirault", "Wes Comeau", "Zoe Langille", "Marcus Ellery",
  ];

  // [type, serial, status, assignee, supervisorIndex, signedOutDaysAgo, dueInDays, notes]
  // dueInDays is relative to today: negative means overdue, null means no due date.
  const ROWS = [
    // Gas monitors
    ["monitor", "GM-24-0101", "signed_out", "Avery Collins", 0, 3, 10, ""],
    ["monitor", "GM-24-0102", "available"],
    ["monitor", "GM-24-0103", "signed_out", "Brandon Pike", 1, 16, -2, ""],
    ["monitor", "GM-24-0104", "available", null, null, null, null, "Bump tested 2 days ago"],
    ["monitor", "GM-24-0105", "signed_out", "Caleb MacIsaac", 2, 5, 9, ""],
    ["monitor", "GM-24-0106", "continuous", "Dana Whitford", 0, 40, null, "Permanent issue, wellsite 14 lead hand"],
    ["monitor", "GM-24-0107", "available"],
    ["monitor", "GM-24-0108", "signed_out", "Ethan Boudreau", 1, 12, 2, ""],
    ["monitor", "GM-24-0109", "retired", null, null, null, null, "Failed calibration, sent for disposal"],
    ["monitor", "GM-24-0110", "available"],
    ["monitor", "GM-24-0111", "signed_out", "Faith Morrison", 2, 18, -4, "Called twice, on days off"],
    ["monitor", "GM-24-0112", "available"],
    ["monitor", "GM-24-0113", "signed_out", "Gavin Leblanc", 0, 1, 13, ""],
    ["monitor", "GM-24-0114", "available"],
    ["monitor", "GM-24-0115", "signed_out", "Hannah Sutherland", 1, 9, 5, ""],
    ["monitor", "GM-24-0116", "available", null, null, null, null, "H2S sensor replaced in October"],
    ["monitor", "GM-24-0117", "signed_out", "Isaac Forde", 2, 14, 0, ""],
    ["monitor", "GM-24-0118", "available"],

    // Radios
    ["radio", "RD-5501", "signed_out", "Avery Collins", 0, 3, 10, ""],
    ["radio", "RD-5502", "available"],
    ["radio", "RD-5503", "signed_out", "Brandon Pike", 1, 16, -2, ""],
    ["radio", "RD-5504", "continuous", "Kyle Matheson", 1, 60, null, "Control room base unit"],
    ["radio", "RD-5505", "available"],
    ["radio", "RD-5506", "signed_out", "Caleb MacIsaac", 2, 5, 9, ""],
    ["radio", "RD-5507", "available", null, null, null, null, "Spare battery in case"],
    ["radio", "RD-5508", "signed_out", "Jenna Rafuse", 0, 7, 7, ""],
    ["radio", "RD-5509", "retired", null, null, null, null, "Cracked housing"],
    ["radio", "RD-5510", "available"],
    ["radio", "RD-5511", "signed_out", "Liam Gallant", 1, 13, 1, ""],
    ["radio", "RD-5512", "available"],
    ["radio", "RD-5513", "signed_out", "Maya Cormier", 2, 20, -6, "Crew is out at the north pad"],
    ["radio", "RD-5514", "available"],
    ["radio", "RD-5515", "signed_out", "Gavin Leblanc", 0, 1, 13, ""],
    ["radio", "RD-5516", "available"],
    ["radio", "RD-5517", "continuous", "Nolan Fraser", 0, 90, null, "Crew lead, keeps it on the truck"],
    ["radio", "RD-5518", "available"],

    // GPS units
    ["gps", "GP-7001", "signed_out", "Avery Collins", 0, 3, 10, ""],
    ["gps", "GP-7002", "available"],
    ["gps", "GP-7003", "signed_out", "Owen Pothier", 1, 8, 6, ""],
    ["gps", "GP-7004", "available"],
    ["gps", "GP-7005", "signed_out", "Paige Hiltz", 2, 11, 3, ""],
    ["gps", "GP-7006", "available"],
    ["gps", "GP-7007", "continuous", "Quinn Arsenault", 2, 35, null, "Survey crew"],
    ["gps", "GP-7008", "signed_out", "Riley Dauphinee", 0, 15, -1, ""],
    ["gps", "GP-7009", "available"],
    ["gps", "GP-7010", "retired", null, null, null, null, "Screen dead"],
    ["gps", "GP-7011", "available"],
    ["gps", "GP-7012", "signed_out", "Sam Kowalczyk", 1, 4, 10, ""],

    // Airport cards
    ["airport card", "AC-021", "signed_out", "Tara Nickerson", 1, 6, 8, ""],
    ["airport card", "AC-022", "available"],
    ["airport card", "AC-023", "available"],
    ["airport card", "AC-024", "signed_out", "Tyler Muise", 2, 10, 4, ""],
    ["airport card", "AC-025", "continuous", "Victor Amirault", 0, 120, null, "Fly-in rotation"],
    ["airport card", "AC-026", "available"],
    ["airport card", "AC-027", "retired", null, null, null, null, "Expired, replaced by AC-028"],
    ["airport card", "AC-028", "available"],
  ];

  const devices = ROWS.map(function (row, i) {
    const [type, serialNumber, status, assignedTo, supIndex, outAgo, dueIn, notes] = row;
    const device = { id: "dev-" + (i + 1), type, serialNumber, status };
    if (assignedTo) {
      device.assignedTo = assignedTo;
      device.assignedBy = SUPERVISORS[supIndex];
      device.signedOutAt = fmtDateTime(dayOffset(-outAgo, 6 + (i % 3), (i * 7) % 60));
      if (dueIn !== null && dueIn !== undefined) device.dueDate = fmtDate(dayOffset(dueIn, 0, 0));
    }
    if (notes) device.notes = notes;
    return device;
  });

  window.MONITOR_LIST_SAMPLE = {
    devices,
    employees: EMPLOYEES,
    supervisors: SUPERVISORS,
  };
})();
