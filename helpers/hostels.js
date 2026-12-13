export function validateHostel(body) {
  if (
    !body ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    body.name.trim().length > 150 ||
    typeof body.description !== "string" ||
    !body.description.trim() ||
    body.description.trim().length > 3000 ||
    typeof body.address !== "string" ||
    !body.address.trim() ||
    typeof body.city !== "string" ||
    !body.city.trim() ||
    !Number.isFinite(body.monthlyRent) ||
    body.monthlyRent < 0 ||
    (body.roomType !== undefined &&
      (typeof body.roomType !== "string" || body.roomType.trim().length > 120)) ||
    !Number.isInteger(body.availableRooms) ||
    body.availableRooms < 0 ||
    (body.isAvailable !== undefined && typeof body.isAvailable !== "boolean") ||
    (body.facilities !== undefined &&
      (!Array.isArray(body.facilities) ||
        body.facilities.some((item) => typeof item !== "string"))) ||
    (body.images !== undefined &&
      (!Array.isArray(body.images) ||
        body.images.some(
          (item) =>
            typeof item !== "string" ||
            !/^https?:\/\/\S+$/i.test(item.trim())
        )))
  ) {
    return false;
  }
  return true;
}

export function getHostelFields(body) {
  return {
    name: body.name.trim(),
    description: body.description.trim(),
    address: body.address.trim(),
    city: body.city.trim(),
    monthlyRent: body.monthlyRent,
    roomType: typeof body.roomType === "string" ? body.roomType.trim() : "",
    availableRooms: body.availableRooms,
    facilities: [
      ...new Set(
        (body.facilities || []).map((item) => item.trim()).filter(Boolean)
      ),
    ],
    images: [...new Set((body.images || []).map((item) => item.trim()))],
    ...(body.isAvailable !== undefined && { isAvailable: body.isAvailable }),
  };
}
