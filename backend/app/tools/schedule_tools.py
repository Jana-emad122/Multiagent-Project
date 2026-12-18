from typing import Any, Dict, List, Optional

from sqlalchemy.ext.asyncio import AsyncSession


class ScheduleTools:
    """Deterministic scheduling tools."""

    @staticmethod
    async def get_deadlines(
        student_id: str,
        db: AsyncSession,
    ) -> List[Dict[str, Any]]:
        """
        Return deadlines.

        The current backend does not contain a separate Deadline model,
        so this safely returns an empty list.
        """
        return []

    @staticmethod
    def create_schedule(
        availability: Dict[str, Any],
        milestones: List[Dict[str, Any]],
        deadlines: Optional[List[Dict[str, Any]]] = None,
    ) -> Dict[str, Any]:

        weekly_hours = availability.get("weekly_study_hours", 15)

        events = []

        default_days = [
            ("Monday", "18:00 - 20:00"),
            ("Tuesday", "19:00 - 21:00"),
            ("Thursday", "18:00 - 20:00"),
            ("Saturday", "10:00 - 13:00"),
        ]

        for index, milestone in enumerate(milestones):
            day, time = default_days[index % len(default_days)]

            events.append(
                {
                    "day": day,
                    "time": time,
                    "title": milestone.get(
                        "title",
                        f"Study Milestone {index + 1}",
                    ),
                    "type": "study",
                }
            )

        return {
            "events": events,
            "feasibility_score": min(1.0, weekly_hours / 15),
        }

    @staticmethod
    def detect_schedule_conflicts(
        events: List[Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """
        Basic conflict detection based on duplicate day/time.
        """

        conflicts = []
        seen = set()

        for event in events:
            key = (
                event.get("day"),
                event.get("time"),
            )

            if key in seen:
                conflicts.append(
                    {
                        "type": "time_collision",
                        "day": event.get("day"),
                        "time": event.get("time"),
                        "message": "Two events have the same time slot.",
                    }
                )
            else:
                seen.add(key)

        return conflicts