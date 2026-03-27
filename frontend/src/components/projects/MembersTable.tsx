import type { MemberDto } from '@/api/projects.api';

interface Props {
  members: MemberDto[];
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export default function MembersTable({ members }: Props) {
  if (members.length === 0) {
    return (
      <p className="text-sm text-[#4B5563] py-4 text-center">Учасників ще немає</p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border border-[#E5E7EB] rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB]">
            <th className="text-left px-4 py-3 font-medium text-[#111827]">Ім'я</th>
            <th className="text-left px-4 py-3 font-medium text-[#111827]">Прізвище</th>
            <th className="text-left px-4 py-3 font-medium text-[#111827]">Email</th>
            <th className="text-left px-4 py-3 font-medium text-[#111827]">Дата приєднання</th>
          </tr>
        </thead>
        <tbody>
          {members.map((member, idx) => (
            <tr
              key={member.userId}
              className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'}
            >
              <td className="px-4 py-3 text-[#111827]">{member.firstName}</td>
              <td className="px-4 py-3 text-[#111827]">{member.lastName}</td>
              <td className="px-4 py-3 text-[#4B5563]">{member.email}</td>
              <td className="px-4 py-3 text-[#4B5563]">{formatDate(member.joinedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
