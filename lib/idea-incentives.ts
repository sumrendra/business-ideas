import type { Incentive, SectorKey } from '@/lib/incentives'

/** A state incentive a small business in one of these sectors could ask for. */
export function incentiveFits(i: Incentive, sectors: SectorKey[]): boolean {
  return (i.enterpriseSize.includes('micro') || i.enterpriseSize.includes('small'))
    && i.sectors.some((s) => s === 'all' || sectors.includes(s))
}
