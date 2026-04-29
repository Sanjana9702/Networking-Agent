import PersonCard from './PersonCard'

export default function ResultsQueue({ people, targetRole, targetCompany }) {
  if (!people.length) return null

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-700">
          {people.length} {people.length === 1 ? 'person' : 'people'} found
          {targetRole && targetCompany ? ` — ${targetRole} at ${targetCompany}` : ''}
        </h2>
        <span className="text-xs text-gray-400">
          {people.filter((p) => p.email).length} email{people.filter((p) => p.email).length !== 1 ? 's' : ''} found
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {people.map((person) => (
          <PersonCard
            key={person.id}
            person={person}
            targetRole={targetRole}
            targetCompany={targetCompany}
          />
        ))}
      </div>
    </section>
  )
}
