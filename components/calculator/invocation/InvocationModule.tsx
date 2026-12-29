'use client';

import { useCalculator } from '../CalculatorContext';
import InvocationItems from './InvocationItems';

export default function InvocationModule() {
    const { state } = useCalculator();
    const { currentSkill } = state;

    // List of skills that support invocation functionality
    const invocationSkills = ['invocation'];

    // Check if the current skill is an invocation skill
    const isInvocationSkill = invocationSkills.includes(currentSkill);

    if (!isInvocationSkill) {
        return null;
    }

    return (
        <div>
            <InvocationItems />
        </div>
    );
}
