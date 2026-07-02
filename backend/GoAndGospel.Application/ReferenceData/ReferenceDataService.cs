using GoAndGospel.Application.Interfaces;

namespace GoAndGospel.Application.ReferenceData;

public class ReferenceDataService(IGoAndGospelDbContext dbContext)
{
    public Task<List<object>> GetVolunteerSkillsAsync()
    {
        // TODO: Implement — maps to useVolunteerSkills
        throw new NotImplementedException();
    }

    public Task<List<object>> GetOrganizationAreasAsync()
    {
        // TODO: Implement — maps to useOrganizationAreas
        throw new NotImplementedException();
    }
}
