namespace GoAndGospel.Application.Opportunities;

public record ExploreOpportunitiesQuery(
    double? Lat,
    double? Long,
    double? MaxDistance,
    Guid[]? Requirements,
    DateTime? StartDate,
    DateTime? EndDate,
    string? SortMode,
    string? Period,
    int? Duration,
    bool? ShowFavoritesOnly,
    Guid? OrganizationId);
